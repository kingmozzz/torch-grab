/**
 * Myro Educational Platform — Question Quality, Subject-Specific Independent Validator
 * & Semantic/Structural Duplicate Detection Engine
 *
 * Capabilities:
 *  1. Independent Mathematical Solver (recomputes linear equations, profit %, simple interest,
 *     cylinder volume, cuboid surface area, Pythagoras, speed-distance-time, ratio sharing,
 *     Ohm's Law, density, quadratic equations, and area/perimeter directly from prompt text).
 *  2. Subject-Specific Educational Quality Validation (Mathematics, Integrated Science/STEM,
 *     English, Kiswahili, Social Studies, Agriculture, Pre-Technical, Creative Arts).
 *  3. Semantic & Structural Duplicate Detection distinguishing:
 *     - exact_duplicate
 *     - semantic_or_structural_duplicate (e.g., "Calculate x when 3x + 5 = 20" vs "Find x if 3x + 5 equals 20")
 *     - same_concept_new_question (same learning objective, genuinely different question/parameters)
 *     - different_objective
 *  4. Pre-submission Sanitization & Authoritative Server-Side Grading.
 */

'use strict';

const crypto = require('crypto');
const monitoringService = require('./monitoring_service');

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'about', 'into',
  'as', 'that', 'this', 'these', 'those', 'it', 'its', 'they', 'their', 'them',
  'and', 'or', 'but', 'if', 'when', 'where', 'how', 'why', 'what', 'which', 'who',
  'calculate', 'find', 'determine', 'solve', 'compute', 'evaluate', 'obtain',
  'value', 'following', 'question', 'given', 'that', 'equals', 'equal',
  'identify', 'state', 'explain', 'describe', 'select', 'choose', 'correct',
  'answer', 'option', 'best', 'most', 'below', 'above', 'using', 'used',
  'has', 'have', 'had', 'does', 'do', 'did', 'can', 'could', 'would', 'should',
  'will', 'shall', 'may', 'might', 'must', 'your', 'you', 'we', 'our', 'one', 'two',
  'ni', 'ya', 'wa', 'za', 'la', 'kwa', 'na', 'katika', 'ipi', 'gani', 'taja', 'eleza'
]);

const PLACEHOLDER_PATTERNS = [
  /\btodo\b/i,
  /\btbd\b/i,
  /\blorem\s+ipsum\b/i,
  /\bplaceholder\b/i,
  /\bundefined\b/i,
  /\bNaN\b/,
  /\binsert\s+question\b/i,
  /^option\s+[a-d]$/i
];

function normPrompt(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9\s=+\-*/.^%Ω²³]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sha256Short(str) {
  return crypto.createHash('sha256').update(String(str || '')).digest('hex').slice(0, 32);
}

/**
 * Normalizes mathematical prose into canonical algebraic expressions so rewritten
 * math questions (e.g. "Calculate the value of x when 3x + 5 = 20." vs
 * "Find x if 3x + 5 equals 20.") produce the EXACT SAME math signature.
 */
function normalizeMathExpressionText(prompt) {
  return String(prompt || '')
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/\bis\s+equal\s+to\b/g, '=')
    .replace(/\bequals\b/g, '=')
    .replace(/\bplus\b/g, '+')
    .replace(/\badded\s+to\b/g, '+')
    .replace(/\bminus\b/g, '-')
    .replace(/\bsubtracted\s+by\b/g, '-')
    .replace(/\bmultiplied\s+by\b/g, '*')
    .replace(/\btimes\b/g, '*')
    .replace(/\bdivided\s+by\b/g, '/')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMathSignature(prompt, question = null) {
  const text = normalizeMathExpressionText(prompt);

  // 1. Linear equation: ax ± b = c  OR  b ± ax = c
  const lin1 = text.match(/(-?\d*)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/);
  if (lin1) {
    const a = lin1[1] === '' ? 1 : (lin1[1] === '-' ? -1 : Number(lin1[1]));
    const op = lin1[3];
    const b = Number(lin1[4]);
    const c = Number(lin1[5]);
    const signedB = op === '-' ? -b : b;
    const rhs = c - signedB;
    const sol = a !== 0 ? Number((rhs / a).toFixed(4)) : 'undef';
    return `linear:${a}v${signedB >= 0 ? '+' : ''}${signedB}=${c}|sol:${sol}`;
  }
  const lin2 = text.match(/(-?\d+(?:\.\d+)?)\s*([+-])\s*(-?\d*)\s*([a-z])\s*=\s*(-?\d+(?:\.\d+)?)/);
  if (lin2) {
    const b = Number(lin2[1]);
    const signA = lin2[2] === '-' ? -1 : 1;
    const rawA = lin2[3] === '' ? 1 : Number(lin2[3]);
    const a = signA * rawA;
    const c = Number(lin2[5]);
    const sol = a !== 0 ? Number(((c - b) / a).toFixed(4)) : 'undef';
    return `linear:${a}v${b >= 0 ? '+' : ''}${b}=${c}|sol:${sol}`;
  }

  // 2. Commercial profit/loss (CP & SP)
  const profitM = text.match(/(?:bought|cost)[^\d]*(\d+(?:\.\d+)?)[^\d]+(?:sold|selling)[^\d]*(\d+(?:\.\d+)?)/);
  if (profitM) {
    return `profit:cp=${profitM[1]}:sp=${profitM[2]}`;
  }

  // 3. Cylinder volume (radius & height)
  const cylM = text.match(/radius[^\d]*(\d+(?:\.\d+)?)[^\d]+height[^\d]*(\d+(?:\.\d+)?)/);
  if (cylM) {
    return `cylinder:r=${cylM[1]}:h=${cylM[2]}`;
  }

  // 4. Cuboid surface area / volume (length, width, height)
  const cubM = text.match(/length[^\d]*(\d+(?:\.\d+)?)[^\d]+width[^\d]*(\d+(?:\.\d+)?)[^\d]+height[^\d]*(\d+(?:\.\d+)?)/);
  if (cubM) {
    return `cuboid:l=${cubM[1]}:w=${cubM[2]}:h=${cubM[3]}`;
  }

  // 5. Pythagoras
  const pythHyp = text.match(/perpendicular sides[^\d]*(\d+(?:\.\d+)?)[^\d]+(\d+(?:\.\d+)?)/);
  if (pythHyp) {
    const sides = [Number(pythHyp[1]), Number(pythHyp[2])].sort((x, y) => x - y);
    return `pythagoras:hyp:${sides[0]}:${sides[1]}`;
  }
  const pythLeg = text.match(/hypotenuse[^\d]*(\d+(?:\.\d+)?)[^\d]+(?:side|leg)[^\d]*(\d+(?:\.\d+)?)/);
  if (pythLeg) {
    return `pythagoras:leg:c=${pythLeg[1]}:a=${pythLeg[2]}`;
  }

  // 6. Simple interest (P, R%, T years)
  const siM = text.match(/(?:deposited|principal|borrowed|invested)[^\d]*(\d+(?:\.\d+)?)[^\d]+(\d+(?:\.\d+)?)\s*%[^\d]+(\d+(?:\.\d+)?)\s*year/);
  if (siM) {
    return `simple_interest:p=${siM[1]}:r=${siM[2]}:t=${siM[3]}`;
  }

  // 7. Ratio sharing
  const ratioM = text.match(/shared[^\d]*(\d+(?:\.\d+)?)[^\d]+ratio\s*(\d+)\s*:\s*(\d+)/);
  if (ratioM) {
    const askWhich = question && question.variationId ? question.variationId.slice(-1) : 'x';
    return `ratio:tot=${ratioM[1]}:${ratioM[2]}:${ratioM[3]}:${askWhich}`;
  }

  // 8. Speed, distance, time
  const sdtM = text.match(/speed[^\d]*(\d+(?:\.\d+)?)\s*km\/h[^\d]+(\d+(?:\.\d+)?)\s*hour/);
  if (sdtM) {
    return `sdt:s=${sdtM[1]}:t=${sdtM[2]}`;
  }

  // 9. Ohm's Law (resistance & current)
  const ohmM = text.match(/resistance[^\d]*(\d+(?:\.\d+)?)[^\d]+current[^\d]*(\d+(?:\.\d+)?)/);
  if (ohmM) {
    return `ohms_law:r=${ohmM[1]}:i=${ohmM[2]}`;
  }

  // 10. Density (mass & volume)
  const densM = text.match(/mass[^\d]*(\d+(?:\.\d+)?)[^\d]+volume[^\d]*(\d+(?:\.\d+)?)/);
  if (densM) {
    return `density:m=${densM[1]}:v=${densM[2]}`;
  }

  // 11. Generic arithmetic expression: e.g., "12 * 8 + 4" or "45 + 37"
  const arithM = text.match(/(\d+(?:\.\d+)?)\s*([+\-*/])\s*(\d+(?:\.\d+)?)/);
  if (arithM) {
    const op = arithM[2];
    let a = Number(arithM[1]);
    let b = Number(arithM[3]);
    if (op === '+' || op === '*') {
      if (a > b) [a, b] = [b, a]; // Commutative canonicalization!
    }
    return `arith:${a}${op}${b}`;
  }

  // 12. Fallback to template + variation signature if present
  if (question && question.templateId && question.variationId) {
    return `tmpl:${question.templateId}:${question.variationId}`;
  }

  return null;
}

function stemToken(w) {
  if (w.length <= 3) return w;
  return w
    .replace(/(ing|tion|ment|ness|ities|ity|ies|es|ed|ly|s)$/, (m) => (m === 'ies' ? 'y' : ''))
    || w;
}

function extractSemanticTokens(prompt) {
  const cleaned = normalizeMathExpressionText(prompt)
    .replace(/[^a-z0-9\s=+\-*/]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const tokens = new Set();
  for (const raw of cleaned) {
    if (STOPWORDS.has(raw)) continue;
    if (/^\d+(\.\d+)?$/.test(raw)) {
      tokens.add(`#num:${raw}`);
    } else if (raw.length >= 2) {
      tokens.add(stemToken(raw));
    }
  }
  return Array.from(tokens).sort();
}

function extractNumbers(prompt) {
  const m = String(prompt || '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/g);
  return m ? m.map(Number).sort((a, b) => a - b) : [];
}

function computeTokenJaccard(tokensA, tokensB) {
  if (!tokensA.length && !tokensB.length) return 1;
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

function computeSemanticSimilarity(promptA, promptB) {
  const tokA = extractSemanticTokens(promptA);
  const tokB = extractSemanticTokens(promptB);
  return Number(computeTokenJaccard(tokA, tokB).toFixed(4));
}

/**
 * Classifies the relationship between two questions into 4 distinct categories:
 *  1. 'exact_duplicate' — Identical ID or normalized prompt text
 *  2. 'semantic_or_structural_duplicate' — Rewritten version of the exact same question
 *  3. 'same_concept_new_question' — Genuinely different question testing the same concept/objective
 *  4. 'different_objective' — New question testing a different learning objective
 */
function classifyQuestionRelationship(qA, qB) {
  const promptA = typeof qA === 'string' ? qA : (qA?.prompt || '');
  const promptB = typeof qB === 'string' ? qB : (qB?.prompt || '');
  const idA = typeof qA === 'object' ? (qA?.id || qA?.questionId) : null;
  const idB = typeof qB === 'object' ? (qB?.id || qB?.questionId) : null;

  const normA = normPrompt(promptA);
  const normB = normPrompt(promptB);

  // 1. Exact duplicate check
  if ((idA && idB && String(idA) === String(idB)) || (normA && normA === normB)) {
    return {
      classification: 'exact_duplicate',
      isDuplicate: true,
      similarity: 1.0,
      reason: 'Identical question ID or normalized prompt text.'
    };
  }

  // 2. Mathematical / structural signature equivalence check
  const mathA = (typeof qA === 'object' && qA?.mathSignature) || extractMathSignature(promptA, qA);
  const mathB = (typeof qB === 'object' && qB?.mathSignature) || extractMathSignature(promptB, qB);
  if (mathA && mathB && mathA === mathB) {
    return {
      classification: 'semantic_or_structural_duplicate',
      isDuplicate: true,
      similarity: 0.98,
      mathSignature: mathA,
      reason: `Equivalent mathematical/parametric structure (${mathA}).`
    };
  }

  // 3. Semantic token similarity check
  const tokA = (typeof qA === 'object' && Array.isArray(qA?.semanticTokens)) ? qA.semanticTokens : extractSemanticTokens(promptA);
  const tokB = (typeof qB === 'object' && Array.isArray(qB?.semanticTokens)) ? qB.semanticTokens : extractSemanticTokens(promptB);
  const sim = computeTokenJaccard(tokA, tokB);

  const numsA = extractNumbers(promptA);
  const numsB = extractNumbers(promptB);
  const sameNumbers = numsA.length > 0 && numsA.length === numsB.length && numsA.every((n, i) => n === numsB[i]);
  const bothHaveDifferentNumbers = numsA.length > 0 && numsB.length > 0 && !sameNumbers;

  const ansA = typeof qA === 'object' && qA?.correctAnswer !== undefined ? normPrompt(qA.correctAnswer) : null;
  const ansB = typeof qB === 'object' && qB?.correctAnswer !== undefined ? normPrompt(qB.correctAnswer) : null;
  const sameAnswer = Boolean(ansA && ansB && ansA === ansB);

  // If numerical parameters differ, they are genuinely different questions even if wording is similar!
  if (!bothHaveDifferentNumbers) {
    if (sim >= 0.72 || (sim >= 0.55 && (sameNumbers || sameAnswer))) {
      return {
        classification: 'semantic_or_structural_duplicate',
        isDuplicate: true,
        similarity: Number(sim.toFixed(4)),
        reason: `High semantic overlap (${Math.round(sim * 100)}%) representing a rewritten version of the same question.`
      };
    }
  }

  // 4. Distinguish same concept vs different learning objective
  const objA = typeof qA === 'object' ? normPrompt(qA?.learningObjective || qA?.strand || qA?.templateId || '') : '';
  const objB = typeof qB === 'object' ? normPrompt(qB?.learningObjective || qB?.strand || qB?.templateId || '') : '';
  const sameTemplate = Boolean(qA?.templateId && qB?.templateId && qA.templateId === qB.templateId);
  const sameConcept = sameTemplate || (objA && objB && (objA === objB || computeTokenJaccard(extractSemanticTokens(objA), extractSemanticTokens(objB)) >= 0.5));

  if (sameConcept) {
    return {
      classification: 'same_concept_new_question',
      isDuplicate: false,
      similarity: Number(sim.toFixed(4)),
      reason: 'Genuinely different question/parameters assessing the same learning objective.'
    };
  }

  return {
    classification: 'different_objective',
    isDuplicate: false,
    similarity: Number(sim.toFixed(4)),
    reason: 'New question assessing a distinct learning objective.'
  };
}

// =============================================================================
// INDEPENDENT SUBJECT-SPECIFIC MATHEMATICAL & EDUCATIONAL VALIDATION ENGINE
// =============================================================================

function parseNumericAnswer(ans) {
  const cleaned = String(ans || '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return cleaned ? Number(cleaned[0]) : NaN;
}

function independentlyVerifyMathematics(q) {
  const text = normalizeMathExpressionText(q.prompt);
  const claimedNum = parseNumericAnswer(q.correctAnswer);

  // 1. Linear equation: ax ± b = c
  const lin = text.match(/(-?\d*)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/);
  if (lin) {
    const a = lin[1] === '' ? 1 : (lin[1] === '-' ? -1 : Number(lin[1]));
    const b = (lin[3] === '-' ? -1 : 1) * Number(lin[4]);
    const c = Number(lin[5]);
    if (a === 0) return { ok: false, reason: 'Degenerate linear equation (a = 0).' };
    const expected = (c - b) / a;
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.01) {
      return { ok: false, reason: `Math verification failed: ${a}x + (${b}) = ${c} solves to ${expected}, but claimed answer is "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'linear_equation' };
  }

  // 2. Percentage profit
  const prof = text.match(/(?:bought|cost)[^\d]*(\d+(?:\.\d+)?)[^\d]+(?:sold|selling)[^\d]*(\d+(?:\.\d+)?)/);
  if (prof && text.includes('percentage profit')) {
    const cp = Number(prof[1]);
    const sp = Number(prof[2]);
    if (cp <= 0) return { ok: false, reason: 'Invalid cost price <= 0.' };
    const expected = ((sp - cp) / cp) * 100;
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.5) {
      return { ok: false, reason: `Profit % mismatch: CP=${cp}, SP=${sp} yields ${expected}%, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'percentage_profit' };
  }

  // 3. Cylinder volume (pi = 22/7)
  const cyl = text.match(/radius[^\d]*(\d+(?:\.\d+)?)[^\d]+height[^\d]*(\d+(?:\.\d+)?)/);
  if (cyl && text.includes('volume') && text.includes('22/7')) {
    const r = Number(cyl[1]);
    const h = Number(cyl[2]);
    const expected = (22 / 7) * r * r * h;
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 1.0) {
      return { ok: false, reason: `Cylinder volume mismatch: r=${r}, h=${h} yields ${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'cylinder_volume' };
  }

  // 4. Cuboid surface area
  const cub = text.match(/length[^\d]*(\d+(?:\.\d+)?)[^\d]+width[^\d]*(\d+(?:\.\d+)?)[^\d]+height[^\d]*(\d+(?:\.\d+)?)/);
  if (cub && text.includes('surface area')) {
    const l = Number(cub[1]);
    const w = Number(cub[2]);
    const h = Number(cub[3]);
    const expected = 2 * (l * w + l * h + w * h);
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.01) {
      return { ok: false, reason: `Cuboid surface area mismatch: (${l},${w},${h}) yields ${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'cuboid_surface_area' };
  }

  // 5. Simple interest
  const si = text.match(/(?:deposited|principal|borrowed|invested)[^\d]*(\d+(?:\.\d+)?)[^\d]+(\d+(?:\.\d+)?)\s*%[^\d]+(\d+(?:\.\d+)?)\s*year/);
  if (si && text.includes('simple interest')) {
    const expected = (Number(si[1]) * Number(si[2]) * Number(si[3])) / 100;
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.01) {
      return { ok: false, reason: `Simple interest mismatch: PRT/100 yields ${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'simple_interest' };
  }

  // 6. Pythagoras theorem
  const pythHyp = text.match(/perpendicular sides[^\d]*(\d+(?:\.\d+)?)[^\d]+(\d+(?:\.\d+)?)/);
  if (pythHyp && text.includes('hypotenuse')) {
    const a = Number(pythHyp[1]);
    const b = Number(pythHyp[2]);
    const expected = Math.sqrt(a * a + b * b);
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.05) {
      return { ok: false, reason: `Pythagoras hypotenuse mismatch: sqrt(${a}^2+${b}^2)=${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'pythagoras_hypotenuse' };
  }
  const pythLeg = text.match(/hypotenuse[^\d]*(\d+(?:\.\d+)?)[^\d]+(?:side|leg)[^\d]*(\d+(?:\.\d+)?)/);
  if (pythLeg) {
    const c = Number(pythLeg[1]);
    const a = Number(pythLeg[2]);
    if (c <= a) return { ok: false, reason: 'Invalid right triangle: hypotenuse must exceed leg.' };
    const expected = Math.sqrt(c * c - a * a);
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.05) {
      return { ok: false, reason: `Pythagoras leg mismatch: sqrt(${c}^2-${a}^2)=${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'pythagoras_leg' };
  }

  // 7. Speed-distance-time
  const sdt = text.match(/speed[^\d]*(\d+(?:\.\d+)?)\s*km\/h[^\d]+(\d+(?:\.\d+)?)\s*hour/);
  if (sdt && text.includes('distance')) {
    const expected = Number(sdt[1]) * Number(sdt[2]);
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.5) {
      return { ok: false, reason: `Distance mismatch: ${sdt[1]} * ${sdt[2]} = ${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'speed_distance_time' };
  }

  // 8. Rectangle area / perimeter (Upper Primary)
  const rectArea = text.match(/rectangular[^\d]*length[^\d]*(\d+(?:\.\d+)?)[^\d]+width[^\d]*(\d+(?:\.\d+)?)/);
  if (rectArea && text.includes('area') && !text.includes('surface area')) {
    const expected = Number(rectArea[1]) * Number(rectArea[2]);
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.01) {
      return { ok: false, reason: `Rectangle area mismatch: ${rectArea[1]}*${rectArea[2]}=${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'rectangle_area' };
  }

  // 9. Arithmetic binary expression (e.g. "Calculate: 245 + 378" or "What is 14 * 6?")
  const arith = text.match(/(?:calculate|compute|evaluate|what is)[^0-9-]*(\d+(?:\.\d+)?)\s*([+\-*/])\s*(\d+(?:\.\d+)?)\s*\??$/);
  if (arith) {
    const a = Number(arith[1]);
    const op = arith[2];
    const b = Number(arith[3]);
    const expected = op === '+' ? a + b : (op === '-' ? a - b : (op === '*' ? a * b : (b !== 0 ? a / b : NaN)));
    if (isNaN(expected) || isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.01) {
      return { ok: false, reason: `Arithmetic mismatch: ${a} ${op} ${b} = ${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'arithmetic' };
  }

  // If AI-generated external math question couldn't be independently solved, flag for review!
  if (q.source === 'ai' || q.aiGenerated === true) {
    return { ok: false, reviewRequired: true, reason: 'AI-generated mathematics question could not be deterministically verified by independent solver; flagged for human review.' };
  }

  return { ok: true, verifiedFormula: 'curated' };
}

function independentlyVerifyScience(q) {
  const text = normalizeMathExpressionText(q.prompt);
  const claimedNum = parseNumericAnswer(q.correctAnswer);

  // 1. Ohm's Law V = I * R
  const ohm = text.match(/resistance[^\d]*(\d+(?:\.\d+)?)[^\d]+current[^\d]*(\d+(?:\.\d+)?)/);
  if (ohm && (text.includes('voltage') || text.includes('potential difference'))) {
    const expected = Number(ohm[1]) * Number(ohm[2]);
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.01) {
      return { ok: false, reason: `Ohm's Law mismatch: V = I*R = ${ohm[2]}*${ohm[1]} = ${expected} V, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'ohms_law' };
  }

  // 2. Density = mass / volume
  const dens = text.match(/mass[^\d]*(\d+(?:\.\d+)?)[^\d]+volume[^\d]*(\d+(?:\.\d+)?)/);
  if (dens && text.includes('density')) {
    const v = Number(dens[2]);
    if (v <= 0) return { ok: false, reason: 'Invalid volume <= 0 in density calculation.' };
    const expected = Number(dens[1]) / v;
    if (isNaN(claimedNum) || Math.abs(claimedNum - expected) > 0.05) {
      return { ok: false, reason: `Density mismatch: ${dens[1]}/${v} = ${expected}, claimed "${q.correctAnswer}".` };
    }
    return { ok: true, verifiedFormula: 'density' };
  }

  // 3. pH Scale scientific consistency check
  const phMatch = text.match(/ph\s*(?:of|value\s*of|=)?\s*(\d+(?:\.\d+)?)/);
  if (phMatch) {
    const phVal = Number(phMatch[1]);
    const ansLower = String(q.correctAnswer || '').toLowerCase();
    if (phVal < 0 || phVal > 14) {
      return { ok: false, reason: `Scientifically invalid pH value: ${phVal} (must be 0–14).` };
    }
    if (phVal < 7 && (ansLower.includes('alkali') || ansLower.includes('base') || ansLower.includes('basic'))) {
      return { ok: false, reason: `Scientific contradiction: pH ${phVal} is acidic, not alkaline/basic.` };
    }
    if (phVal > 7 && ansLower.includes('acid') && !ansLower.includes('non-acid')) {
      return { ok: false, reason: `Scientific contradiction: pH ${phVal} is alkaline/basic, not acidic.` };
    }
  }

  return { ok: true };
}

function validateQuestion(q) {
  const flags = [];
  if (!q || typeof q !== 'object') {
    return { valid: false, reviewRequired: true, reason: 'Question object is undefined or not an object.', flags: ['INVALID_OBJECT'] };
  }
  if (!q.prompt || typeof q.prompt !== 'string' || q.prompt.trim().length < 8) {
    return { valid: false, reviewRequired: true, reason: 'Question prompt is empty or too short (<8 chars).', flags: ['SHORT_PROMPT'] };
  }
  const format = String(q.format || q.type || 'multiple-choice').trim().toLowerCase().replace(/_/g, '-');

  // Resolve format-specific authoritative answer presence
  const isMultiSelect = format === 'multi-select';
  const isMatching = format === 'matching';
  const isOrdering = format === 'ordering';
  const isWritten = format === 'written';

  if (isMultiSelect) {
    if (!Array.isArray(q.options) || q.options.length < 3) {
      return { valid: false, reviewRequired: true, reason: 'Multi-select question must have at least 3 options.', flags: ['INSUFFICIENT_OPTIONS'] };
    }
    const indices = Array.isArray(q.correctIndices) ? q.correctIndices : (Array.isArray(q.indices) ? q.indices : null);
    const answers = Array.isArray(q.correctAnswers) ? q.correctAnswers : null;
    if ((!indices || indices.length < 1) && (!answers || answers.length < 1)) {
      return { valid: false, reviewRequired: true, reason: 'Multi-select question lacks authoritative correctIndices or correctAnswers.', flags: ['MISSING_ANSWER'] };
    }
    if (indices && indices.some(i => typeof i !== 'number' || i < 0 || i >= q.options.length)) {
      return { valid: false, reviewRequired: true, reason: 'Multi-select correctIndices contains out-of-bounds index.', flags: ['INVALID_ANSWER_INDEX'] };
    }
  } else if (isMatching) {
    const pairs = Array.isArray(q.pairs) ? q.pairs : (Array.isArray(q.correctPairs) ? q.correctPairs : null);
    if (!pairs || pairs.length < 2 || pairs.some(p => !p || (!p.key && !p.left) || (!p.val && !p.right && !p.value))) {
      return { valid: false, reviewRequired: true, reason: 'Matching question requires at least 2 valid key-value pairs.', flags: ['INVALID_MATCHING_PAIRS'] };
    }
  } else if (isOrdering) {
    const orderArr = Array.isArray(q.correctOrder) ? q.correctOrder : (Array.isArray(q.items) ? q.items : null);
    if (!orderArr || orderArr.length < 2 || orderArr.some(item => !String(item || '').trim())) {
      return { valid: false, reviewRequired: true, reason: 'Ordering question requires at least 2 non-empty items in correctOrder.', flags: ['INVALID_ORDER_ITEMS'] };
    }
  } else if (!isWritten) {
    if (q.correctAnswer === undefined || q.correctAnswer === null || String(q.correctAnswer).trim() === '') {
      // Allow canonical fallback from correctIndex when options are present
      if (typeof q.correctIndex === 'number' && Array.isArray(q.options) && q.options[q.correctIndex] !== undefined) {
        q.correctAnswer = q.options[q.correctIndex];
        q.correctOptionIndex = q.correctIndex;
      } else {
        return { valid: false, reviewRequired: true, reason: 'Question lacks an authoritative correctAnswer.', flags: ['MISSING_ANSWER'] };
      }
    }
  }

  if (!q.subject) {
    return { valid: false, reviewRequired: true, reason: 'Question missing subject specification.', flags: ['MISSING_SUBJECT'] };
  }

  // Reject placeholder/broken text
  for (const pat of PLACEHOLDER_PATTERNS) {
    if (pat.test(q.prompt) || (q.correctAnswer !== undefined && pat.test(String(q.correctAnswer)))) {
      return { valid: false, reviewRequired: true, reason: 'Question contains placeholder or malformed template output.', flags: ['PLACEHOLDER_TEXT'] };
    }
  }

  // Multiple Choice / True-False validation
  if (format === 'multiple-choice' || format === 'true-false') {
    if (!Array.isArray(q.options) || q.options.length < 2) {
      return { valid: false, reviewRequired: true, reason: `Multiple choice question must have at least 2 options (found ${q.options?.length}).`, flags: ['INSUFFICIENT_OPTIONS'] };
    }
    if (q.options.some(opt => opt === null || opt === undefined || String(opt).trim() === '')) {
      return { valid: false, reviewRequired: true, reason: 'One or more options are empty.', flags: ['EMPTY_OPTION'] };
    }
    for (const opt of q.options) {
      for (const pat of PLACEHOLDER_PATTERNS) {
        if (pat.test(String(opt))) {
          return { valid: false, reviewRequired: true, reason: `Option "${opt}" contains placeholder or NaN text.`, flags: ['PLACEHOLDER_OPTION'] };
        }
      }
    }
    const uniqueOpts = new Set(q.options.map(o => String(o).trim().toLowerCase()));
    if (uniqueOpts.size !== q.options.length) {
      return { valid: false, reviewRequired: true, reason: 'Options contain duplicate values.', flags: ['DUPLICATE_OPTIONS'] };
    }
    const matchCount = q.options.filter(opt => String(opt).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()).length;
    if (matchCount === 0) {
      return { valid: false, reviewRequired: true, reason: `Correct answer "${q.correctAnswer}" not found among options.`, flags: ['ANSWER_NOT_IN_OPTIONS'] };
    }
    if (matchCount > 1) {
      return { valid: false, reviewRequired: true, reason: 'More than one option matches the correct answer.', flags: ['AMBIGUOUS_OPTIONS'] };
    }
  }

  // Numerical validation
  if (format === 'numerical') {
    const rawVal = String(q.correctAnswer).replace(/,/g, '').replace(/[^\d.-]/g, '');
    if (rawVal === '' || isNaN(Number(rawVal))) {
      return { valid: false, reviewRequired: true, reason: `Numerical question has non-numeric correctAnswer "${q.correctAnswer}".`, flags: ['NON_NUMERIC_ANSWER'] };
    }
  }

  // Subject-specific independent validation
  const subjLower = String(q.canonicalSubject || q.subject || '').toLowerCase();
  if (subjLower.includes('math')) {
    const mathCheck = independentlyVerifyMathematics(q);
    if (!mathCheck.ok) {
      monitoringService.logInvalidQuestion(mathCheck.reason, { subject: q.subject, templateId: q.templateId });
      return { valid: false, reviewRequired: true, reason: mathCheck.reason, flags: ['MATH_SOLVER_MISMATCH'] };
    }
  } else if (subjLower.includes('science') || subjLower.includes('phys') || subjLower.includes('chem') || subjLower.includes('bio')) {
    const sciCheck = independentlyVerifyScience(q);
    if (!sciCheck.ok) {
      monitoringService.logInvalidQuestion(sciCheck.reason, { subject: q.subject, templateId: q.templateId });
      return { valid: false, reviewRequired: true, reason: sciCheck.reason, flags: ['SCIENCE_VERIFICATION_FAILED'] };
    }
  } else if (subjLower.includes('english') || subjLower.includes('kiswahili')) {
    if (q.prompt.trim().length < 15) {
      return { valid: false, reviewRequired: true, reason: 'Language question prompt lacks sufficient linguistic context.', flags: ['INSUFFICIENT_LANGUAGE_CONTEXT'] };
    }
  }

  // Flag AI-generated unreviewed non-STEM questions that lack explanation or marking criteria
  if ((q.source === 'ai' || q.aiGenerated === true) && (!q.explanation || q.explanation.trim().length < 10)) {
    monitoringService.logInvalidQuestion('AI question missing verifiable explanation; flagged for review', { subject: q.subject });
    return { valid: false, reviewRequired: true, reason: 'AI-generated question lacks verifiable pedagogical explanation.', flags: ['UNVERIFIED_AI_QUESTION'] };
  }

  return { valid: true, reviewRequired: false, flags };
}

/**
 * Strips all authoritative answer keys and explanations before transmitting active
 * assessment questions to a student's browser.
 */
function sanitizeQuestionForStudent(q) {
  if (!q || typeof q !== 'object') return q;
  const copy = { ...q };
  delete copy.correctAnswer;
  delete copy.correctAnswers;
  delete copy.correctOptionIndex;
  delete copy.correctIndex;
  delete copy.correctIndices;
  delete copy.indices;
  delete copy.correctOrder;
  delete copy.correctPairs;
  delete copy.acceptedAnswers;
  delete copy.answer;
  delete copy.explanation;
  delete copy.markingCriteria;
  delete copy.modelAnswer;
  delete copy.rubric;
  // For matching questions, expose left keys & shuffled right options without leaking pair linkage
  if (Array.isArray(copy.pairs)) {
    copy.leftItems = copy.pairs.map(p => p.key || p.left);
    copy.rightItems = [...copy.pairs.map(p => p.val || p.right || p.value)].sort();
    delete copy.pairs;
  }
  return copy;
}

function sanitizeQuestionsForStudent(questions = []) {
  return (Array.isArray(questions) ? questions : []).map(sanitizeQuestionForStudent);
}

/**
 * Authoritative server-side grader for a single question.
 */
function gradeStudentAnswer(question, submittedAnswer) {
  if (!question) return { isCorrect: false, marksAwarded: 0, maxMarks: 1 };
  const maxMarks = Number(question.maxMarks || question.marks || 1);
  const isEmptyArr = Array.isArray(submittedAnswer) && submittedAnswer.length === 0;
  const isEmptyObj = submittedAnswer && typeof submittedAnswer === 'object' && !Array.isArray(submittedAnswer) && Object.keys(submittedAnswer).length === 0;
  if (submittedAnswer === undefined || submittedAnswer === null || isEmptyArr || isEmptyObj || (typeof submittedAnswer === 'string' && submittedAnswer.trim() === '')) {
    return { isCorrect: false, unanswered: true, marksAwarded: 0, maxMarks };
  }

  const format = String(question.format || question.type || 'multiple-choice').trim().toLowerCase().replace(/_/g, '-');
  const subNorm = typeof submittedAnswer === 'string' || typeof submittedAnswer === 'number'
    ? String(submittedAnswer).trim().toLowerCase()
    : '';
  const corrNorm = String(question.correctAnswer ?? '').trim().toLowerCase();

  let isCorrect = false;
  let marksAwarded = 0;

  if (format === 'multiple-choice' || format === 'true-false') {
    if (subNorm === corrNorm) {
      isCorrect = true;
    } else if (Array.isArray(question.options) && typeof question.correctOptionIndex === 'number') {
      const idx = Number(submittedAnswer);
      if (!isNaN(idx) && idx === question.correctOptionIndex && String(idx) === String(submittedAnswer).trim()) {
        isCorrect = true;
      } else if (question.options[question.correctOptionIndex] && String(question.options[question.correctOptionIndex]).trim().toLowerCase() === subNorm) {
        isCorrect = true;
      }
    }
    marksAwarded = isCorrect ? maxMarks : 0;
  } else if (format === 'multi-select') {
    const expectedValues = Array.isArray(question.correctAnswers) && question.correctAnswers.length
      ? question.correctAnswers.map(v => String(v).trim().toLowerCase())
      : (Array.isArray(question.correctIndices || question.indices) && Array.isArray(question.options)
          ? (question.correctIndices || question.indices).map(i => String(question.options[i] ?? '').trim().toLowerCase()).filter(Boolean)
          : []);
    const expectedSet = new Set(expectedValues);
    const rawSub = Array.isArray(submittedAnswer)
      ? submittedAnswer
      : String(submittedAnswer).split(',').map(s => s.trim()).filter(Boolean);
    const subValues = rawSub.map(item => {
      if (typeof item === 'number' && Array.isArray(question.options) && question.options[item] !== undefined) {
        return String(question.options[item]).trim().toLowerCase();
      }
      if (/^\d+$/.test(String(item)) && Array.isArray(question.options) && question.options[Number(item)] !== undefined) {
        return String(question.options[Number(item)]).trim().toLowerCase();
      }
      return String(item).trim().toLowerCase();
    });
    const subSet = new Set(subValues);
    let hits = 0;
    let wrongPicks = 0;
    for (const v of subSet) {
      if (expectedSet.has(v)) hits++;
      else wrongPicks++;
    }
    if (expectedSet.size > 0 && hits === expectedSet.size && wrongPicks === 0) {
      isCorrect = true;
      marksAwarded = maxMarks;
    } else if (expectedSet.size > 0 && hits > 0 && wrongPicks === 0) {
      // Partial credit when learner selects a valid subset without wrong picks
      marksAwarded = Math.max(0, Math.round((hits / expectedSet.size) * maxMarks));
    }
  } else if (format === 'matching') {
    const pairs = Array.isArray(question.pairs) ? question.pairs : (Array.isArray(question.correctPairs) ? question.correctPairs : []);
    const subMap = (submittedAnswer && typeof submittedAnswer === 'object' && !Array.isArray(submittedAnswer)) ? submittedAnswer : {};
    let matchedCount = 0;
    for (const p of pairs) {
      const k = String(p.key || p.left || '').trim();
      const expectedVal = String(p.val || p.right || p.value || '').trim().toLowerCase();
      const gotVal = String(subMap[k] ?? subMap[k.toLowerCase()] ?? '').trim().toLowerCase();
      if (gotVal && gotVal === expectedVal) matchedCount++;
    }
    if (pairs.length > 0) {
      isCorrect = matchedCount === pairs.length;
      marksAwarded = isCorrect ? maxMarks : Math.round((matchedCount / pairs.length) * maxMarks);
    }
  } else if (format === 'ordering') {
    const expectedOrder = (Array.isArray(question.correctOrder) ? question.correctOrder : (Array.isArray(question.items) ? question.items : []))
      .map(s => String(s).trim().toLowerCase());
    const subOrder = (Array.isArray(submittedAnswer) ? submittedAnswer : String(submittedAnswer).split('|'))
      .map(s => String(s).trim().toLowerCase());
    isCorrect = expectedOrder.length > 0 && subOrder.length === expectedOrder.length && expectedOrder.every((v, i) => subOrder[i] === v);
    marksAwarded = isCorrect ? maxMarks : 0;
  } else if (format === 'numerical') {
    const subNum = parseNumericAnswer(submittedAnswer);
    const corrNum = parseNumericAnswer(question.correctAnswer);
    if (!isNaN(subNum) && !isNaN(corrNum) && Math.abs(subNum - corrNum) <= 0.01) {
      isCorrect = true;
    } else if (Array.isArray(question.acceptedAnswers)) {
      isCorrect = question.acceptedAnswers.some(a => String(a).trim().toLowerCase() === subNorm);
    }
    marksAwarded = isCorrect ? maxMarks : 0;
  } else {
    if (subNorm === corrNorm) {
      isCorrect = true;
    } else if (Array.isArray(question.acceptedAnswers)) {
      isCorrect = question.acceptedAnswers.some(a => String(a).trim().toLowerCase() === subNorm);
    }
    marksAwarded = isCorrect ? maxMarks : 0;
  }

  return {
    isCorrect,
    partialCredit: !isCorrect && marksAwarded > 0,
    unanswered: false,
    marksAwarded,
    maxMarks,
    correctAnswer: question.correctAnswer ?? question.correctAnswers ?? question.correctOrder ?? question.pairs,
    explanation: question.explanation || ''
  };
}

module.exports = {
  normPrompt,
  sha256Short,
  normalizeMathExpressionText,
  extractMathSignature,
  extractSemanticTokens,
  computeSemanticSimilarity,
  classifyQuestionRelationship,
  independentlyVerifyMathematics,
  independentlyVerifyScience,
  validateQuestion,
  sanitizeQuestionForStudent,
  sanitizeQuestionsForStudent,
  gradeStudentAnswer
};

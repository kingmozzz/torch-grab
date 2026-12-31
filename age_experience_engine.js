// =============================================================================
// TORCH GRAB — 4-STAGE DEVELOPMENTAL AGE-EXPERIENCE & UNIFIED
// INTELLIGENT LEARNING PROGRESS UI ENGINE
//
// Transforms Student (/app) and Independent Learner (/independent) dashboards
// genuinely across all 4 Kenyan CBC / CBE developmental stages:
//   - Experience A: Grades 1–3   ("Discover, Explore & Play")
//   - Experience B: Grades 4–6   ("Challenge, Understand & Achieve")
//   - Experience C: Grades 7–9   ("Understand, Develop & Apply")
//   - Experience D: Grades 10–12 ("Master, Analyse & Prepare")
//
// Powered strictly by real recorded evidence from GET /api/learning/intelligence
// (zero fabricated mastery percentages, zero fake progress, constructive language).
// Preserves Student vs Independent Learner isolation and consistent Torch Grab identity.
// =============================================================================
(function (global) {
  'use strict';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseGradeNumber(grade) {
    const m = String(grade || '').match(/\b(12|11|10|[1-9])\b/);
    return m ? Number(m[1]) : 8;
  }

  function getAgeBandConfig(grade, pathway) {
    const num = parseGradeNumber(grade);
    const gradeLabel = `Grade ${num}`;
    if (num <= 3) {
      return {
        id: 'grades_1_3',
        gradeNum: num,
        gradeLabel,
        badge: `${gradeLabel} • Discover, Explore & Play`,
        stageTitle: 'Lower Primary Explorer Hub',
        motto: 'Discover, Explore & Play',
        subtitle: 'Pick a colourful learning island, tap to play interactive games, and collect real stars as you learn.',
        accentBg: 'bg-amber-50 dark:bg-amber-950/30',
        accentBorder: 'border-amber-200 dark:border-amber-800/60',
        accentText: 'text-amber-900 dark:text-amber-200',
        pillBg: 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200',
        milestoneLabel: null,
        navLabels: {
          dashboard: 'My Learning',
          subjects: 'Explore Worlds',
          revision: 'Play & Practise',
          progress: 'My Stars'
        }
      };
    }
    if (num <= 6) {
      return {
        id: 'grades_4_6',
        gradeNum: num,
        gradeLabel,
        badge: num === 6
          ? `Grade 6 • Upper Primary • KPSEA Readiness`
          : `${gradeLabel} • Upper Primary Challenge`,
        stageTitle: 'Upper Primary Challenge Hub',
        motto: 'Challenge, Understand & Achieve',
        subtitle: num === 6
          ? 'Build strong subject mastery with structured challenges, clear step-by-step explanations, and KPSEA readiness practice.'
          : 'Take on subject challenges, understand every concept step by step, and earn meaningful achievements.',
        accentBg: 'bg-teal-50/70 dark:bg-teal-950/30',
        accentBorder: 'border-teal-200 dark:border-teal-800/60',
        accentText: 'text-teal-950 dark:text-teal-200',
        pillBg: 'bg-teal-100 text-teal-900 dark:bg-teal-900/50 dark:text-teal-200',
        milestoneLabel: num === 6 ? 'KPSEA Readiness Active' : 'Upper Primary CBC',
        navLabels: {
          dashboard: 'Challenge Hub',
          subjects: 'My Subjects',
          revision: 'Challenge & Revise',
          progress: 'My Achievements'
        }
      };
    }
    if (num <= 9) {
      return {
        id: 'grades_7_9',
        gradeNum: num,
        gradeLabel,
        badge: `${gradeLabel} • Junior School CBC${num === 9 ? ' • KJSEA' : ''}`,
        stageTitle: 'Junior School Academic Workspace',
        motto: 'Understand, Develop & Apply',
        subtitle: 'Track strand-level CBC progress, complete adaptive spaced revision, and strengthen conceptual understanding.',
        accentBg: 'bg-slate-50 dark:bg-slate-900/60',
        accentBorder: 'border-slate-200 dark:border-slate-800',
        accentText: 'text-[#10243A] dark:text-slate-100',
        pillBg: 'bg-teal-50 text-[#0D756F] border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
        milestoneLabel: 'KJSEA Alignment',
        navLabels: null
      };
    }
    const cleanPathway = pathway ? String(pathway) : 'Senior Pathway';
    return {
      id: 'grades_10_12',
      gradeNum: num,
      gradeLabel,
      badge: `${gradeLabel} • Senior School CBE • ${cleanPathway}`,
      stageTitle: 'Senior School CBE Mastery Console',
      motto: 'Master, Analyse & Prepare',
      subtitle: `Structured ${cleanPathway} pathway mastery, higher-order examination preparation, and evidence-based topic analytics.`,
      accentBg: 'bg-slate-900 text-white',
      accentBorder: 'border-slate-800',
      accentText: 'text-white',
      pillBg: 'bg-teal-500/20 text-teal-200 border border-teal-400/30',
      milestoneLabel: `${cleanPathway} Pathway • Exam Readiness`,
      navLabels: null
    };
  }

  function tierBadgeMeta(tier) {
    if (tier === 'extension') {
      return {
        label: 'Challenge & Extension',
        cls: 'bg-indigo-50 text-indigo-800 border border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800'
      };
    }
    if (tier === 'foundational') {
      return {
        label: 'Guided Foundations',
        cls: 'bg-amber-50 text-amber-900 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800'
      };
    }
    return {
      label: 'Core Grade Level',
      cls: 'bg-teal-50 text-[#0D756F] border border-teal-200 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800'
    };
  }

  function triggerPortalAction(step, portalKind) {
    try {
      const subj = step?.subject || '';
      if (step?.type === 'teacher_homework' || step?.type === 'teacher_revision') {
        if (typeof global.navigateTo === 'function') global.navigateTo('assignments');
        else if (typeof global.switchView === 'function') global.switchView('assignments');
        return;
      }
      if (step?.type === 'next_curriculum_lesson' || step?.type === 'diagnostic_baseline') {
        if (portalKind === 'independent') {
          if (typeof global.navigateTo === 'function') global.navigateTo('learningareas');
          else if (typeof global.switchView === 'function') global.switchView('learningareas');
        } else {
          if (typeof global.navigateTo === 'function') global.navigateTo('subjects');
          else if (typeof global.switchView === 'function') global.switchView('subjects');
        }
        return;
      }
      // Targeted revision, spaced refresh, adaptive extension challenge, end-of-topic/term
      if (portalKind === 'independent') {
        if (typeof global.navigateTo === 'function') global.navigateTo('revision');
        else if (typeof global.switchView === 'function') global.switchView('revision');
      } else {
        if (typeof global.navigateTo === 'function') global.navigateTo('revision');
        else if (typeof global.switchView === 'function') global.switchView('revision');
      }
      if (subj && subj !== 'All') {
        setTimeout(() => {
          const sel = document.getElementById('revision-subject-select') || document.getElementById('indep-revision-subject');
          if (sel) {
            const match = Array.from(sel.options || []).find(o => o.value.toLowerCase().includes(subj.toLowerCase()) || o.text.toLowerCase().includes(subj.toLowerCase()));
            if (match) {
              sel.value = match.value;
              sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        }, 180);
      }
    } catch (_) {}
  }

  function renderAgeAndIntelligencePanel(data, portalKind) {
    const band = getAgeBandConfig(data.grade, data.pathway);
    const adaptive = data.adaptiveDifficulty || { tier: 'core', label: 'Core Grade Level', reason: 'Practise to calibrate difficulty.' };
    const trend = data.improvementTrend || { hasTrend: false, label: 'Building Baseline', summary: 'Complete practice questions to unlock your improvement trend.' };
    const steps = Array.isArray(data.nextSteps) ? data.nextSteps.slice(0, band.id === 'grades_1_3' ? 2 : 4) : [];
    const focusTopics = Array.isArray(data.focusPracticeTopics) ? data.focusPracticeTopics.slice(0, 3) : [];
    const masteredTopics = Array.isArray(data.masteredTopics) ? data.masteredTopics.slice(0, 3) : [];
    const subjIntel = Array.isArray(data.subjectIntelligence) ? data.subjectIntelligence.slice(0, 6) : [];
    const tMeta = tierBadgeMeta(adaptive.tier);

    // -------------------------------------------------------------------------
    // EXPERIENCE A — GRADES 1–3 ("Discover, Explore & Play")
    // Simple, joyful, touch-friendly, zero heavy analytics jargon
    // -------------------------------------------------------------------------
    if (band.id === 'grades_1_3') {
      const topStep = steps[0] || { title: `Explore your ${band.gradeLabel} Learning Worlds`, reason: 'Pick any topic island to play and learn!' };
      return `
        <section id="myro-age-experience-panel" data-age-band="grades_1_3" class="myro-intel-card p-5 sm:p-6 bg-gradient-to-r from-amber-50 via-white to-teal-50 dark:from-amber-950/30 dark:via-slate-900 dark:to-teal-950/30 border-2 border-amber-200 dark:border-amber-800/60">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-1.5 min-w-0">
              <span class="myro-age-pill bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100">
                ★ ${esc(band.gradeLabel)} &bull; ${esc(band.motto)}
              </span>
              <h2 class="text-lg sm:text-xl font-extrabold text-[#10243A] dark:text-white leading-snug">
                Your Next Fun Discovery
              </h2>
              <p class="text-sm text-slate-600 dark:text-slate-300">
                <strong>${esc(topStep.title)}</strong> — ${esc(topStep.reason)}
              </p>
            </div>
            <button type="button" data-myro-step-idx="0" class="myro-intel-step-btn shrink-0 px-5 py-3.5 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white font-extrabold text-sm shadow-sm transition min-h-[48px]">
              Let&apos;s Play &amp; Learn &rarr;
            </button>
          </div>
          ${masteredTopics.length > 0 ? `
            <div class="mt-4 pt-3 border-t border-amber-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <span>★ Great job mastering:</span>
              ${masteredTopics.map(m => `<span class="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50">${esc(m.topic)}</span>`).join('')}
            </div>
          ` : ''}
        </section>
      `;
    }

    // -------------------------------------------------------------------------
    // EXPERIENCE B — GRADES 4–6 ("Challenge, Understand & Achieve")
    // Structured Upper Primary Challenge Hub (including Grade 6 KPSEA readiness)
    // -------------------------------------------------------------------------
    if (band.id === 'grades_4_6') {
      return `
        <section id="myro-age-experience-panel" data-age-band="grades_4_6" class="myro-intel-card p-5 sm:p-6 space-y-5 border-2 border-teal-200/80 dark:border-teal-800/60">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div class="space-y-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="myro-age-pill ${band.pillBg}">${esc(band.badge)}</span>
                <span class="myro-age-pill ${tMeta.cls}">Level: ${esc(tMeta.label)}</span>
              </div>
              <h2 class="text-lg sm:text-xl font-extrabold text-[#10243A] dark:text-white">${esc(band.stageTitle)}</h2>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">${esc(band.subtitle)}</p>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-left md:text-right shrink-0">
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Progress Trend</div>
              <div class="text-sm font-extrabold text-[#10243A] dark:text-white mt-0.5">${esc(trend.label)}</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">${data.completedLessons || 0}/${data.totalLessons || 0} lessons completed</div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div class="lg:col-span-7 space-y-2.5">
              <div class="text-xs font-extrabold uppercase tracking-wider text-[#128F88]">Your Next Challenge Missions</div>
              ${steps.map((st, idx) => `
                <div class="p-3.5 rounded-xl bg-[#F8F9F7] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">${esc(st.subject || 'CBC')}</span>
                      ${st.isRevision ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">Guided Practice</span>' : '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-900">Challenge Mission</span>'}
                    </div>
                    <div class="text-sm font-bold text-[#10243A] dark:text-white mt-1">${esc(st.title)}</div>
                    <p class="text-xs text-slate-600 dark:text-slate-300 mt-0.5">${esc(st.reason)}</p>
                  </div>
                  <button type="button" data-myro-step-idx="${idx}" class="myro-intel-step-btn shrink-0 px-3.5 py-2 rounded-xl bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold transition min-h-[40px]">
                    Start &rarr;
                  </button>
                </div>
              `).join('')}
            </div>

            <div class="lg:col-span-5 space-y-3">
              <div class="text-xs font-extrabold uppercase tracking-wider text-[#10243A] dark:text-slate-200">Subject Mastery Snapshot</div>
              <div class="space-y-2.5">
                ${subjIntel.length === 0 ? `<p class="text-xs text-slate-500">Complete your first practice challenge to see subject mastery rings here.</p>` : subjIntel.slice(0, 4).map(si => {
                  const pct = si.accuracyPct !== null && si.accuracyPct !== undefined ? si.accuracyPct : si.lessonCompletionPct;
                  return `
                    <div class="p-3 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="font-bold text-[#10243A] dark:text-white truncate">${esc(si.subject)}</span>
                        <span class="font-extrabold text-[#128F88] shrink-0">${si.evidenceAttempts > 0 ? pct + '% accuracy' : (si.lessonCompletionPct + '% lessons')}</span>
                      </div>
                      <div class="myro-progress-track">
                        <div class="myro-progress-fill bg-[#128F88]" style="width:${Math.max(4, Math.min(100, Number(pct) || 0))}%"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">${esc(adaptive.reason)}</p>
            </div>
          </div>
        </section>
      `;
    }

    // -------------------------------------------------------------------------
    // EXPERIENCE C (Grades 7–9 Junior School) & EXPERIENCE D (Grades 10–12 Senior School)
    // Distinct academic density, exam preparation & evidence-backed analytics
    // -------------------------------------------------------------------------
    const isSenior = band.id === 'grades_10_12';
    return `
      <section id="myro-age-experience-panel" data-age-band="${esc(band.id)}" class="myro-intel-card overflow-hidden">
        <!-- Stage Identity & Adaptive Calibration Strip -->
        <div class="p-5 sm:p-6 ${isSenior ? 'bg-[#10243A] text-white' : 'bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800'}">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="space-y-1.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="myro-age-pill ${band.pillBg}">${esc(band.badge)}</span>
                <span class="myro-age-pill ${isSenior ? 'bg-white/10 text-white border border-white/20' : tMeta.cls}">
                  Adaptive Tier: ${esc(tMeta.label)}
                </span>
                ${isSenior ? `<span class="myro-age-pill bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">Exam Preparation Mode</span>` : ''}
              </div>
              <h2 class="text-lg sm:text-xl font-extrabold ${isSenior ? 'text-white' : 'text-[#10243A] dark:text-white'}">
                ${isSenior ? 'Senior School CBE Mastery &amp; Examination Intelligence' : 'Intelligent Learning Progress &amp; Recommended Next Steps'}
              </h2>
              <p class="text-xs sm:text-sm ${isSenior ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'} max-w-2xl">
                ${esc(adaptive.reason)}
              </p>
            </div>

            <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 shrink-0">
              <div class="px-3.5 py-2.5 rounded-xl ${isSenior ? 'bg-white/10 border border-white/15' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}">
                <div class="text-[10px] font-bold uppercase tracking-wider ${isSenior ? 'text-slate-300' : 'text-slate-500'}">Syllabus</div>
                <div class="text-base font-extrabold ${isSenior ? 'text-white' : 'text-[#10243A] dark:text-white'} mt-0.5">${data.syllabusCompletionPct || 0}%</div>
                <div class="text-[10px] ${isSenior ? 'text-slate-300' : 'text-slate-500'}">${data.completedLessons || 0}/${data.totalLessons || 0} lessons</div>
              </div>
              <div class="px-3.5 py-2.5 rounded-xl ${isSenior ? 'bg-white/10 border border-white/15' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}">
                <div class="text-[10px] font-bold uppercase tracking-wider ${isSenior ? 'text-slate-300' : 'text-slate-500'}">Growth Trend</div>
                <div class="text-sm font-extrabold ${trend.direction === 'improving' ? 'text-emerald-400' : (isSenior ? 'text-teal-200' : 'text-[#128F88]')} mt-0.5">${esc(trend.label)}</div>
                <div class="text-[10px] ${isSenior ? 'text-slate-300' : 'text-slate-500'}">${trend.totalAttempts || 0} verified attempts</div>
              </div>
              <div class="col-span-2 lg:col-span-1 px-3.5 py-2.5 rounded-xl ${isSenior ? 'bg-white/10 border border-white/15' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}">
                <div class="text-[10px] font-bold uppercase tracking-wider ${isSenior ? 'text-slate-300' : 'text-slate-500'}">Topics Mastered</div>
                <div class="text-base font-extrabold ${isSenior ? 'text-white' : 'text-[#10243A] dark:text-white'} mt-0.5">${masteredTopics.length}</div>
                <div class="text-[10px] ${isSenior ? 'text-slate-300' : 'text-slate-500'}">${focusTopics.length} focus review</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Body: Recommended Study Queue + Topic/Subject Intelligence -->
        <div class="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- Left: Explainable Study Recommendations -->
          <div class="lg:col-span-7 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#128F88]">
                ${isSenior ? 'Priority Examination &amp; Revision Queue' : 'Recommended Next Steps (Evidence-Based)'}
              </h3>
              <span class="text-[11px] text-slate-500 dark:text-slate-400">Updated from real activity</span>
            </div>
            <div class="space-y-2.5">
              ${steps.map((st, idx) => {
                const stepTier = tierBadgeMeta(st.difficultyTier || 'core');
                return `
                  <div class="p-3.5 rounded-xl bg-[#F8F9F7] dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="min-w-0 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">${esc(st.subject || 'CBC')}</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded ${stepTier.cls}">${esc(stepTier.label)}</span>
                        ${st.isRevision ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">Spaced Revision</span>' : ''}
                      </div>
                      <div class="text-sm font-bold text-[#10243A] dark:text-white">${esc(st.title)}</div>
                      <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${esc(st.reason)}</p>
                    </div>
                    <button type="button" data-myro-step-idx="${idx}" class="myro-intel-step-btn shrink-0 w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition min-h-[44px] whitespace-nowrap">
                      ${st.isRevision ? 'Revise Now' : 'Open'} &rarr;
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Right: Topic Focus, Mastery & Subject Adaptive Matrix -->
          <div class="lg:col-span-5 space-y-4">
            <div>
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#10243A] dark:text-slate-200 mb-2">
                ${isSenior ? 'Subject Pathway &amp; Adaptive Matrix' : 'Subject Readiness &amp; Adaptive Level'}
              </h3>
              <div class="space-y-2">
                ${subjIntel.length === 0 ? `
                  <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                    Start any ${esc(band.gradeLabel)} subject lesson or practice set to populate verified topic progress.
                  </div>
                ` : subjIntel.map(si => {
                  const pct = si.evidenceAttempts > 0 && si.accuracyPct !== null ? si.accuracyPct : si.lessonCompletionPct;
                  const metricText = si.evidenceAttempts > 0 && si.accuracyPct !== null
                    ? `${si.accuracyPct}% (${si.evidenceAttempts} att.)`
                    : `${si.lessonCompletionPct}% lessons`;
                  return `
                    <div class="p-2.5 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="font-bold text-[#10243A] dark:text-white truncate">${esc(si.subject)}</span>
                        <span class="text-[11px] font-bold text-[#128F88] shrink-0">${esc(metricText)}</span>
                      </div>
                      <div class="myro-progress-track">
                        <div class="myro-progress-fill ${pct >= 80 ? 'bg-emerald-500' : (pct >= 55 ? 'bg-[#128F88]' : 'bg-amber-500')}" style="width:${Math.max(3, Math.min(100, Number(pct) || 0))}%"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            ${focusTopics.length > 0 ? `
              <div class="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-1.5">
                <div class="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-200">Areas to Revisit</div>
                ${focusTopics.map(ft => `
                  <div class="text-xs text-amber-950 dark:text-amber-100 flex items-center justify-between gap-2">
                    <span class="truncate"><strong>${esc(ft.subject)}</strong> — ${esc(ft.topic)}</span>
                    <span class="font-bold shrink-0">${ft.accuracyPct ?? 0}%</span>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                <strong class="text-[#10243A] dark:text-white">Trajectory:</strong> ${esc(trend.summary)}
              </div>
            `}
          </div>
        </div>
      </section>
    `;
  }

  function applyAgeBandDecorations(data, portalKind) {
    const band = getAgeBandConfig(data.grade, data.pathway);
    document.documentElement.setAttribute('data-myro-age-band', band.id);

    // Update hero stage badge cleanly so Grade 6, Grade 9, and Grade 12 never display hardcoded "Grade 8"
    const yearBadge = document.getElementById('home-year-badge');
    if (yearBadge) {
      const dot = '<span class="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0"></span>';
      const suffix = portalKind === 'independent' ? ' • Independent' : '';
      yearBadge.innerHTML = `${dot}<span>${esc(band.badge)}${esc(suffix)}</span>`;
    }

    // Update continue-learning fallback title if it still shows hardcoded Grade 8 text for a non-Grade-8 learner
    if (band.gradeNum !== 8) {
      const contTitle = document.getElementById('continue-learning-title');
      if (contTitle && /Grade\s*8/i.test(contTitle.textContent || '')) {
        const firstStep = (data.nextSteps && data.nextSteps[0]) ? data.nextSteps[0].title : `${band.gradeLabel} Core CBC Practice`;
        contTitle.textContent = `${band.gradeLabel} • ${firstStep}`;
      }
      const contCard = document.getElementById('continue-learning-card');
      if (contCard && /Grade\s*8/i.test(contCard.textContent || '')) {
        const divList = contCard.querySelectorAll('div');
        divList.forEach(d => {
          if (d.children.length === 0 && /Mathematics\s*\(Grade\s*8\)/i.test(d.textContent || '')) {
            const firstStep = (data.nextSteps && data.nextSteps[0]) ? data.nextSteps[0].title : `${band.gradeLabel} CBC Learning Path`;
            d.textContent = `${band.gradeLabel} • ${firstStep}`;
          }
        });
      }
    }
  }

  async function initLearnerExperience(portalKind) {
    try {
      const resp = await fetch('/api/learning/intelligence', { credentials: 'include' });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data || !data.success) return;

      global.__MYRO_LEARNING_INTELLIGENCE__ = data;
      applyAgeBandDecorations(data, portalKind);

      // Find mount target inside the active dashboard container (works for Grades 1-3, 4-6, 7-9, 10-12!)
      const hostContainer = portalKind === 'independent'
        ? document.getElementById('view-home')
        : document.querySelector('#view-dashboard main') || document.getElementById('view-dashboard');
      if (!hostContainer) return;

      let mount = document.getElementById('myro-age-experience-mount');
      if (!mount) {
        mount = document.createElement('div');
        mount.id = 'myro-age-experience-mount';
        mount.className = 'w-full';
        // Place prominently right after the primary hero banner inside scholar sections, or after primary dashboard
        const scholarWrap = portalKind === 'independent'
          ? document.getElementById('indep-scholar-dashboard-sections')
          : document.getElementById('student-scholar-dashboard-sections');
        const primaryWrap = portalKind === 'independent'
          ? document.getElementById('indep-primary-grade-dashboard')
          : document.getElementById('student-primary-grade-dashboard');

        const isPrimaryVisible = primaryWrap && !primaryWrap.classList.contains('hidden') && primaryWrap.innerHTML.trim().length > 0;
        if (isPrimaryVisible) {
          primaryWrap.insertAdjacentElement('afterend', mount);
        } else if (scholarWrap && scholarWrap.firstElementChild) {
          scholarWrap.firstElementChild.insertAdjacentElement('afterend', mount);
        } else {
          hostContainer.prepend(mount);
        }
      }

      mount.innerHTML = renderAgeAndIntelligencePanel(data, portalKind);
      const steps = Array.isArray(data.nextSteps) ? data.nextSteps : [];
      mount.querySelectorAll('.myro-intel-step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-myro-step-idx') || 0);
          triggerPortalAction(steps[idx] || steps[0], portalKind);
        });
      });
    } catch (_e) {
      // Never crash dashboard if offline or unauthenticated
    }
  }

  // Expose public helper + auto-init cleanly on /app and /independent
  global.MyroAgeExperience = {
    getAgeBandConfig,
    refresh: function () {
      const p = (global.location && global.location.pathname) || '';
      if (p.includes('independent')) return initLearnerExperience('independent');
      if (p.includes('app')) return initLearnerExperience('student');
    }
  };

  if (typeof document !== 'undefined') {
    const start = () => {
      const p = (global.location && global.location.pathname) || '';
      if (p.includes('independent')) setTimeout(() => initLearnerExperience('independent'), 450);
      else if (p.includes('app')) setTimeout(() => initLearnerExperience('student'), 450);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})(window);

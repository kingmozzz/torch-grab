/**
 * Myro Educational Platform — Reusable Grades 1–5 Animation & Visual Polish Engine
 *
 * Provides one clean, lightweight, GPU-accelerated motion & visual theme system shared across:
 *   - Student Portal (/app)
 *   - Independent Learner Portal (/independent)
 *   - Teacher Homework Preview (/teacher)
 *   - Primary Session Player & Badge Celebrations
 *
 * Features:
 *   1. Grade 1–5 Distinct Visual Theme Tokens (colour palettes, backdrops, card geometry)
 *   2. Smooth GPU transitions: stage entrances, question slides, card lifts, progress shimmers
 *   3. Animated Glowing Star Renderer (`renderAnimatedStar`) & Star Trail Bursts (`burstStarCelebration`)
 *   4. Smooth Animated XP & Star Odometer (`animateCount`)
 *   5. Strictly respects `prefers-reduced-motion` and never blocks UI or touch interactions!
 */
(function (global) {
  'use strict';

  const GRADE_VISUAL_THEMES = {
    1: {
      grade: 1,
      name: 'Playful Discovery',
      heroClass: 'bg-gradient-to-br from-amber-100 via-teal-50 to-rose-50 dark:from-teal-950/70 dark:via-surface-900 dark:to-amber-950/50 border-2 border-amber-300 dark:border-teal-700',
      pillClass: 'bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 border-amber-500 shadow-2xs',
      accentBar: 'from-amber-400 via-orange-400 to-teal-400',
      cardRadius: 'rounded-3xl',
      worldBadge: 'bg-amber-100 text-amber-900 border-amber-300'
    },
    2: {
      grade: 2,
      name: 'Growing Confidence',
      heroClass: 'bg-gradient-to-br from-sky-100 via-teal-50 to-amber-50 dark:from-sky-950/60 dark:via-surface-900 dark:to-teal-950/50 border-2 border-sky-300 dark:border-sky-700',
      pillClass: 'bg-gradient-to-r from-sky-500 to-teal-500 text-white border-sky-600 shadow-2xs',
      accentBar: 'from-sky-400 via-teal-400 to-emerald-400',
      cardRadius: 'rounded-3xl',
      worldBadge: 'bg-sky-100 text-sky-900 border-sky-300'
    },
    3: {
      grade: 3,
      name: 'Building Understanding',
      heroClass: 'bg-gradient-to-br from-indigo-100 via-violet-50 to-teal-50 dark:from-indigo-950/60 dark:via-surface-900 dark:to-purple-950/40 border-2 border-indigo-300 dark:border-indigo-700',
      pillClass: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-700 shadow-2xs',
      accentBar: 'from-indigo-500 via-purple-500 to-teal-400',
      cardRadius: 'rounded-3xl',
      worldBadge: 'bg-indigo-100 text-indigo-900 border-indigo-300'
    },
    4: {
      grade: 4,
      name: 'Upper Primary Explorer',
      heroClass: 'bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 text-white border-2 border-emerald-600',
      pillClass: 'bg-white/20 text-white border-white/35',
      accentBar: 'from-emerald-400 via-teal-400 to-cyan-400',
      cardRadius: 'rounded-3xl',
      worldBadge: 'bg-emerald-100 text-emerald-900 border-emerald-300'
    },
    5: {
      grade: 5,
      name: 'Upper Primary Achiever',
      heroClass: 'bg-gradient-to-r from-[#0F2F4A] via-[#105368] to-[#128F88] text-white border-2 border-[#128F88]',
      pillClass: 'bg-amber-400/20 text-amber-200 border-amber-300/50',
      accentBar: 'from-amber-400 via-teal-400 to-sky-400',
      cardRadius: 'rounded-2xl',
      worldBadge: 'bg-teal-100 text-teal-900 border-teal-300'
    }
  };

  function prefersReducedMotion() {
    try { return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_e) { return false; }
  }

  function ensureStyles() {
    if (typeof document === 'undefined' || document.getElementById('myro-animations-v6-styles')) return;
    const style = document.createElement('style');
    style.id = 'myro-animations-v6-styles';
    style.textContent = `
      @keyframes myroStageEnter {
        0% { opacity: 0; transform: translateY(10px) scale(0.985); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes myroQSlideIn {
        0% { opacity: 0; transform: translateX(16px); }
        100% { opacity: 1; transform: translateX(0); }
      }
      @keyframes myroStarTwinkle {
        0%, 100% { transform: scale(1) rotate(0deg); filter: drop-shadow(0 2px 6px rgba(250, 204, 21, 0.35)); }
        50% { transform: scale(1.08) rotate(5deg); filter: drop-shadow(0 4px 12px rgba(250, 204, 21, 0.65)); }
      }
      @keyframes myroFloatGentle {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @keyframes myroShimmerSweep {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      @keyframes myroSparkleBurst {
        0% { transform: translate(0, 0) scale(0.5) rotate(0deg); opacity: 1; }
        70% { opacity: 1; }
        100% { transform: translate(var(--tx, 40px), var(--ty, -65px)) scale(1.1) rotate(180deg); opacity: 0; }
      }
      @keyframes myroBadgeHalo {
        0%, 100% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.45); }
        50% { box-shadow: 0 0 0 16px rgba(250, 204, 21, 0); }
      }
      .myro-stage-enter { animation: myroStageEnter 0.34s cubic-bezier(.22, 1, .36, 1) both; }
      .myro-q-slide-in { animation: myroQSlideIn 0.28s cubic-bezier(.22, 1, .36, 1) both; }
      .myro-star-twinkle { animation: myroStarTwinkle 2.6s ease-in-out infinite; display: inline-flex; }
      .myro-float-gentle { animation: myroFloatGentle 3.2s ease-in-out infinite; }
      .myro-badge-halo { animation: myroBadgeHalo 2.1s ease-out infinite; }
      .myro-card-lift { transition: transform 180ms cubic-bezier(.22, 1, .36, 1), box-shadow 180ms ease, border-color 180ms ease; }
      .myro-card-lift:hover { transform: translateY(-3px); }
      .myro-shimmer-bar {
        background-size: 200% 100%;
        animation: myroShimmerSweep 3.4s linear infinite;
      }
      .myro-sparkle-particle {
        position: fixed;
        z-index: 240;
        pointer-events: none;
        will-change: transform, opacity;
        animation: myroSparkleBurst 0.88s cubic-bezier(.16, .84, .32, 1) forwards;
      }
      @media (prefers-reduced-motion: reduce) {
        .myro-stage-enter, .myro-q-slide-in, .myro-star-twinkle, .myro-float-gentle,
        .myro-badge-halo, .myro-shimmer-bar, .myro-sparkle-particle {
          animation: none !important;
          transition: none !important;
        }
        .myro-card-lift:hover { transform: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function getGradeTheme(gradeNum) {
    const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
    return GRADE_VISUAL_THEMES[g] || GRADE_VISUAL_THEMES[1];
  }

  function renderAnimatedStar(size, opts) {
    ensureStyles();
    const s = Number(size || 32);
    const animate = opts && opts.static ? '' : 'myro-star-twinkle';
    const svg = (global.MyroIllustrations && typeof global.MyroIllustrations.getIllustrationSvg === 'function')
      ? global.MyroIllustrations.getIllustrationSvg('star', s)
      : `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><polygon points="32,7 39.4,22.4 56.4,24.8 44,36.8 47,53.8 32,45.6 17,53.8 20,36.8 7.6,24.8 24.6,22.4" fill="#FACC15" stroke="#B45309" stroke-width="2.4"/></svg>`;
    return `<span class="${animate}" data-animated-star="1">${svg}</span>`;
  }

  /**
   * Launches a crisp, lightweight GPU radial star & sparkle burst around any element.
   */
  function burstStarCelebration(originEl, count) {
    ensureStyles();
    if (prefersReducedMotion() || typeof document === 'undefined') return;
    const rect = originEl && typeof originEl.getBoundingClientRect === 'function'
      ? originEl.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 20, height: 20 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const total = Math.max(4, Math.min(14, Number(count || 8)));
    const colors = ['#FACC15', '#14B8A6', '#FB7185', '#38BDF8', '#A78BFA', '#4ADE80'];

    for (let i = 0; i < total; i++) {
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.4;
      const dist = 58 + Math.random() * 68;
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist - 34);
      const node = document.createElement('div');
      node.className = 'myro-sparkle-particle';
      node.style.left = `${cx - 12}px`;
      node.style.top = `${cy - 12}px`;
      node.style.setProperty('--tx', `${tx}px`);
      node.style.setProperty('--ty', `${ty}px`);
      if (i % 2 === 0 && global.MyroIllustrations) {
        node.innerHTML = global.MyroIllustrations.getIllustrationSvg('star', 24);
      } else {
        const col = colors[i % colors.length];
        node.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="${col}"><path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"/></svg>`;
      }
      document.body.appendChild(node);
      setTimeout(() => node.remove(), 920);
    }
  }

  /**
   * Smoothly animates a numeric reward counter (Stars / XP) without layout shifts.
   */
  function animateCount(el, fromVal, toVal, { prefix = '', suffix = '', durationMs = 520 } = {}) {
    if (!el) return;
    const start = Number(fromVal || 0);
    const end = Number(toVal || 0);
    if (prefersReducedMotion() || start === end) {
      el.textContent = `${prefix}${end}${suffix}`;
      return;
    }
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(start + (end - start) * eased);
      el.textContent = `${prefix}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureStyles);
    else ensureStyles();
  }

  global.MyroAnimations = {
    GRADE_VISUAL_THEMES,
    ensureStyles,
    getGradeTheme,
    prefersReducedMotion,
    renderAnimatedStar,
    burstStarCelebration,
    animateCount
  };
})(typeof window !== 'undefined' ? window : globalThis);

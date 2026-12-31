/**
 * Myro Educational Platform — Grades 1–5 Complete Interactive Learning Engine UI
 *
 * Powers:
 *   1. Visual Learning World Maps (Mango Fruit Market, Kenya Nature Garden, Storybook Treehouse, etc.)
 *   2. Strict ONE-QUESTION-AT-A-TIME Focus Player with Maturing Learning Companion ("Mia")
 *   3. True Pointer-Event Drag-and-Drop (Desktop Mouse + Touchscreen Mobile/Tablet + Tap & Keyboard Fallback)
 *      for Sorting, Visual Matching, Number Sequences, Word Building, and Visual Counting
 *   4. Redesigned Visual Illustrated Matching (zero confusing tiny numbers; connected visual pairs)
 *   5. Exact Server-Synced Live 24-Hour Cooldown Timers
 *   6. Dedicated Full-Screen Badge-Unlocked Celebration Overlay
 *   7. Teacher Live Student Preview Mode (`openHomeworkPreview`)
 *   8. Student Interactive Teacher Homework Player (`openTeacherAssignment`)
 *   9. Professional Non-Verbal Sound Effects integration (via MyroSoundFX — ZERO voiceovers/speech!)
 *
 * Strictly non-verbal sound effects only (no voiceover/TTS). Respects `prefers-reduced-motion`. Color-independent cues.
 */
(function (global) {
  'use strict';

  function sfx(method) {
    try {
      if (global.MyroSoundFX && typeof global.MyroSoundFX[method] === 'function') {
        global.MyroSoundFX[method]();
      }
    } catch (_e) {}
  }

  function renderSfxToggle(id, compact) {
    // Phase 10: Persistent Sound button intentionally omitted from active player UI; audio preferences remain in Settings while non-verbal SFX stay active.
    return '';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAuthHeaders(includeJson) {
    const h = {};
    if (includeJson) h['Content-Type'] = 'application/json';
    try {
      const tok = localStorage.getItem('myro_student_token')
        || localStorage.getItem('myro_independent_token')
        || localStorage.getItem('myro_session_token')
        || localStorage.getItem('myro_teacher_token');
      if (tok) h['Authorization'] = 'Bearer ' + tok;
    } catch (_e) {}
    return h;
  }

  function getIllustration(kind, size) {
    const s = size || 52;
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getIllustrationSvg === 'function') {
      return global.MyroIllustrations.getIllustrationSvg(kind, s);
    }
    if (global.MyroPrimaryUX && typeof global.MyroPrimaryUX.getRichIllustrationSvg === 'function') {
      return global.MyroPrimaryUX.getRichIllustrationSvg(kind, s);
    }
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><polygon points="32,7 39.4,22.4 56.4,24.8 44,36.8 47,53.8 32,45.6 17,53.8 20,36.8 7.6,24.8 24.6,22.4" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/></svg>`;
  }

  function resolveVisualKind(explicitKind, text, fallback) {
    if (explicitKind) return explicitKind;
    if (global.MyroIllustrations && typeof global.MyroIllustrations.resolveVisualKindFromText === 'function') {
      return global.MyroIllustrations.resolveVisualKindFromText(text, fallback || 'star');
    }
    return fallback || 'star';
  }

  function getMaturingCompanion(gradeNum, mood, size) {
    const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getCompanionSvg === 'function') {
      return global.MyroIllustrations.getCompanionSvg(g, mood || 'idle', size || 64);
    }
    return getIllustration('star', size || 56);
  }

  function getCompanionLine(gradeNum, context) {
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getCompanionDialogue === 'function') {
      return global.MyroIllustrations.getCompanionDialogue(gradeNum, context);
    }
    return "Let's learn and explore together!";
  }

  function getWorldMeta(subjectKey, gradeNum) {
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getWorldMeta === 'function') {
      return global.MyroIllustrations.getWorldMeta(subjectKey, gradeNum);
    }
    return { worldName: 'Learning World', subtitle: 'Choose a destination to begin!', sceneType: 'default', landmarks: ['star'] };
  }

  function getWorldScene(subjectKey, gradeNum) {
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getWorldSceneSvg === 'function') {
      return global.MyroIllustrations.getWorldSceneSvg(subjectKey, gradeNum);
    }
    return '';
  }

  function getDestinationLandmark(subjectKey, idx, size) {
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getDestinationLandmarkSvg === 'function') {
      return global.MyroIllustrations.getDestinationLandmarkSvg(subjectKey, idx, size || 44);
    }
    return getIllustration('star', size || 44);
  }

  // ===========================================================================
  // LIVE SERVER-SYNCED 24-HOUR COUNTDOWN CLOCK (Never trusts local device time!)
  // ===========================================================================
  let _serverOffsetMs = 0; // localNow - serverNow
  let _cooldownTickTimer = null;

  function syncServerClock(serverNowMs) {
    if (Number.isFinite(Number(serverNowMs)) && Number(serverNowMs) > 1000000000000) {
      _serverOffsetMs = Date.now() - Number(serverNowMs);
    }
  }

  function getServerNowEstimateMs() {
    return Date.now() - _serverOffsetMs;
  }

  function formatCountdownText(remainingMs, gradeNum) {
    const safe = Math.max(0, Number(remainingMs) || 0);
    if (safe <= 0) return 'Ready now!';
    const totalSec = Math.ceil(safe / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const g = Number(gradeNum || 1);
    if (g <= 2) {
      return hrs > 0 ? `${hrs}h ${String(mins).padStart(2, '0')}m` : `${mins}m ${String(secs).padStart(2, '0')}s`;
    }
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }

  function startCooldownTicker() {
    if (_cooldownTickTimer) clearInterval(_cooldownTickTimer);
    _cooldownTickTimer = setInterval(() => {
      const nodes = document.querySelectorAll('[data-live-cooldown-expires]');
      if (!nodes.length) {
        clearInterval(_cooldownTickTimer);
        _cooldownTickTimer = null;
        return;
      }
      const nowEst = getServerNowEstimateMs();
      nodes.forEach(el => {
        const expMs = Number(el.getAttribute('data-live-cooldown-expires') || 0);
        const gNum = Number(el.getAttribute('data-live-cooldown-grade') || 1);
        const prefix = el.getAttribute('data-live-cooldown-prefix') || '';
        const rem = Math.max(0, expMs - nowEst);
        const formatted = formatCountdownText(rem, gNum);
        el.textContent = prefix ? `${prefix}${formatted}` : formatted;
      });
    }, 1000);
  }

  // ===========================================================================
  // GPU-ACCELERATED ANIMATIONS & ACCESSIBILITY STYLES (Respects Reduced Motion!)
  // ===========================================================================
  function ensurePlayerStyles() {
    if (document.getElementById('myro-primary-player-styles')) return;
    const style = document.createElement('style');
    style.id = 'myro-primary-player-styles';
    style.textContent = `
      @keyframes myroStarPop {
        0% { transform: scale(0.45) rotate(-12deg); opacity: 0; }
        60% { transform: scale(1.14) rotate(5deg); opacity: 1; }
        100% { transform: scale(1) rotate(0deg); opacity: 1; }
      }
      @keyframes myroGentleShake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-7px); }
        45% { transform: translateX(6px); }
        70% { transform: translateX(-4px); }
        88% { transform: translateX(3px); }
      }
      @keyframes myroBadgeZoom {
        0% { transform: scale(0.55) rotate(-6deg); opacity: 0; }
        65% { transform: scale(1.07) rotate(2deg); opacity: 1; }
        100% { transform: scale(1) rotate(0deg); opacity: 1; }
      }
      @keyframes myroStarFly {
        0% { transform: translate(0, 0) scale(0.7) rotate(0deg); opacity: 1; }
        65% { transform: translate(65px, -110px) scale(1.25) rotate(145deg); opacity: 1; }
        100% { transform: translate(110px, -175px) scale(0.5) rotate(240deg); opacity: 0; }
      }
      @keyframes myroConfettiFall {
        0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
        100% { transform: translateY(75px) rotate(290deg); opacity: 0; }
      }
      @keyframes myroPairGlow {
        0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55); transform: scale(1.02); }
        100% { box-shadow: 0 0 0 12px rgba(16, 185, 129, 0); transform: scale(1); }
      }
      @keyframes myroSnapIn {
        0% { transform: scale(1.12); opacity: 0.7; }
        65% { transform: scale(0.96); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      .myro-star-pop { animation: myroStarPop 0.4s cubic-bezier(.2,1.25,.4,1) both; }
      .myro-snap-in { animation: myroSnapIn 0.26s cubic-bezier(.2,1.25,.4,1) both; }
      .myro-gentle-shake { animation: myroGentleShake 0.42s ease-in-out both; }
      .myro-badge-zoom { animation: myroBadgeZoom 0.52s cubic-bezier(.18,1.28,.4,1) both; }
      .myro-pair-glow { animation: myroPairGlow 0.55s ease-out both; }
      .myro-draggable { touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease; }
      .myro-draggable:active { cursor: grabbing; }
      .myro-dragging-source { opacity: 0.28; transform: scale(0.95); }
      .myro-drop-hint {
        border-color: #14B8A6 !important;
        box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.16);
      }
      .myro-drop-active {
        border-color: #0D9488 !important;
        background-color: rgba(204, 251, 241, 0.90) !important;
        transform: scale(1.03);
        box-shadow: 0 0 0 4px rgba(20, 184, 166, 0.30);
      }
      .myro-drag-ghost {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 220;
        pointer-events: none;
        will-change: transform;
        filter: drop-shadow(0 18px 28px rgba(15, 23, 42, 0.28));
      }
      .myro-drag-ghost-returning {
        transition: transform 190ms cubic-bezier(.22, 1.15, .36, 1), opacity 190ms ease !important;
      }
      .myro-flying-star {
        position: fixed;
        z-index: 230;
        pointer-events: none;
        animation: myroStarFly 0.85s cubic-bezier(.18,.88,.32,1) forwards;
      }
      .myro-confetti-bit {
        position: fixed;
        z-index: 225;
        pointer-events: none;
        width: 10px;
        height: 10px;
        border-radius: 3px;
        animation: myroConfettiFall 0.9s ease-out forwards;
      }
      @media (prefers-reduced-motion: reduce) {
        .myro-star-pop, .myro-gentle-shake, .myro-badge-zoom, .myro-pair-glow, .myro-flying-star, .myro-confetti-bit {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function prefersReducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_e) { return false; }
  }

  function spawnCelebrationParticles(originEl) {
    if (prefersReducedMotion()) return;
    if (global.MyroAnimations && typeof global.MyroAnimations.burstStarCelebration === 'function') {
      global.MyroAnimations.burstStarCelebration(originEl, 10);
    }
    const rect = originEl ? originEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 40, height: 40 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Flying star particle moving upward toward star counter
    const star = document.createElement('div');
    star.className = 'myro-flying-star';
    star.style.left = `${cx - 20}px`;
    star.style.top = `${cy - 20}px`;
    star.innerHTML = getIllustration('star', 40);
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 900);
  }

  function refreshHostPortalAfterCompletion() {
    try {
      if (typeof global.refreshAllAuthoritativeData === 'function') global.refreshAllAuthoritativeData();
      if (typeof global.loadAuthoritativeLearningProgress === 'function') global.loadAuthoritativeLearningProgress();
      if (typeof global.loadAndRenderStudentAdventures === 'function') global.loadAndRenderStudentAdventures();
      if (typeof global.loadStudentDailyGoals === 'function') global.loadStudentDailyGoals();
      if (typeof global.refreshOverview === 'function') global.refreshOverview();
      if (typeof global.loadAndRenderIndepAdventures === 'function') global.loadAndRenderIndepAdventures();
      if (typeof global.loadAndRenderIndepDailyGoals === 'function') global.loadAndRenderIndepDailyGoals();
      if (typeof global.loadAchievementsFromServer === 'function') global.loadAchievementsFromServer();
      if (typeof global.loadAssignmentsFromServer === 'function') global.loadAssignmentsFromServer();
    } catch (_e) {}
  }

  // ===========================================================================
  // SMOOTH GPU-ACCELERATED DRAG-AND-DROP CONTROLLER (rAF + Spring Return + Touch Safe!)
  // ===========================================================================
  const DragCtrl = {
    active: null,
    bound: false,
    _rafId: 0,
    _pendingPt: null,
    _savedBodyOverflow: '',

    ensureBound() {
      if (this.bound) return;
      this.bound = true;
      document.addEventListener('pointermove', (e) => this.onMove(e), { passive: false });
      document.addEventListener('pointerup', (e) => this.onEnd(e));
      document.addEventListener('pointercancel', (e) => this.onCancel(e));
      window.addEventListener('blur', () => { if (this.active) this.cleanup(false); });
      // Also support direct touchstart/touchmove/touchend for Safari & touch-emulation reliability!
      document.addEventListener('touchmove', (e) => {
        if (!this.active || this.active.mode !== 'touch') return;
        const t = e.touches && e.touches[0];
        if (!t) return;
        this._moveAt(t.clientX, t.clientY, e);
      }, { passive: false });
      document.addEventListener('touchend', () => {
        if (!this.active || this.active.mode !== 'touch') return;
        this._finish();
      });
      document.addEventListener('touchcancel', () => {
        if (this.active && this.active.mode === 'touch') this.cleanup(true);
      });
    },

    _targetDropTypeFor(kind) {
      return {
        sorting: 'sort-bucket',
        matching: 'match-right',
        seq: 'seq-blank',
        word: 'word-drop',
        counter: 'counter-basket',
        ordering: 'order-slot'
      }[kind] || null;
    },

    start(ev, el) {
      if (ev.type === 'pointerdown' && ev.pointerType === 'touch' && this.active && this.active.mode === 'touch') return;
      if (ev.type === 'pointerdown' && ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
      if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return;
      this.ensureBound();
      const kind = el.getAttribute('data-drag-kind');
      const value = el.getAttribute('data-drag-value');
      if (!kind || value === null) return;
      const isTouch = ev.type === 'touchstart';
      const pt = isTouch ? (ev.touches && ev.touches[0]) : ev;
      if (!pt) return;
      const rect = el.getBoundingClientRect();
      this.active = {
        mode: isTouch ? 'touch' : 'pointer',
        pointerId: isTouch ? 'touch' : ev.pointerId,
        el,
        kind,
        value,
        originLeft: rect.left,
        originTop: rect.top,
        startX: pt.clientX,
        startY: pt.clientY,
        offsetX: pt.clientX - rect.left,
        offsetY: pt.clientY - rect.top,
        width: rect.width,
        dragging: false,
        ghost: null,
        hoveredZone: null,
        hintedZones: []
      };
    },

    onMove(ev) {
      const a = this.active;
      if (!a || a.mode !== 'pointer' || ev.pointerId !== a.pointerId) return;
      this._moveAt(ev.clientX, ev.clientY, ev);
    },

    _moveAt(cx, cy, ev) {
      const a = this.active;
      if (!a) return;
      const dx = cx - a.startX;
      const dy = cy - a.startY;
      if (!a.dragging) {
        if (Math.hypot(dx, dy) < 5) return;
        a.dragging = true;
        a.el.classList.add('myro-dragging-source');
        // Prevent accidental page scrolling on mobile while actively dragging!
        this._savedBodyOverflow = document.body.style.overflow || '';
        document.body.style.overflow = 'hidden';

        const ghost = a.el.cloneNode(true);
        ghost.classList.remove('myro-dragging-source');
        ghost.classList.add('myro-drag-ghost');
        ghost.style.width = `${Math.max(100, a.width)}px`;
        ghost.style.transform = `translate3d(${cx - a.offsetX}px, ${cy - a.offsetY}px, 0) scale(1.05) rotate(-1.5deg)`;
        document.body.appendChild(ghost);
        a.ghost = ghost;

        // Softly highlight all valid target drop zones so destinations are immediately clear!
        const targetDropType = this._targetDropTypeFor(a.kind);
        if (targetDropType) {
          const zones = Array.from(document.querySelectorAll(`[data-drop-type="${targetDropType}"]`));
          zones.forEach(z => z.classList.add('myro-drop-hint'));
          a.hintedZones = zones;
        }
      }
      if (ev && ev.cancelable) ev.preventDefault();

      // Throttle GPU transform & hit-testing via requestAnimationFrame for silky 60fps smoothness!
      this._pendingPt = { cx, cy };
      if (!this._rafId) {
        this._rafId = requestAnimationFrame(() => {
          this._rafId = 0;
          const pt = this._pendingPt;
          const cur = this.active;
          if (!cur || !pt) return;
          if (cur.ghost) {
            cur.ghost.style.transform = `translate3d(${pt.cx - cur.offsetX}px, ${pt.cy - cur.offsetY}px, 0) scale(1.05) rotate(-1.5deg)`;
          }
          const targetDropType = this._targetDropTypeFor(cur.kind);
          let found = null;
          if (targetDropType) {
            const under = document.elementsFromPoint(pt.cx, pt.cy);
            for (const node of under) {
              const z = node.closest ? node.closest(`[data-drop-type="${targetDropType}"]`) : null;
              if (z) { found = z; break; }
            }
          }
          if (cur.hoveredZone && cur.hoveredZone !== found) {
            cur.hoveredZone.classList.remove('myro-drop-active');
            cur.hoveredZone.removeAttribute('data-drop-hover');
          }
          if (found) {
            found.classList.add('myro-drop-active');
            found.setAttribute('data-drop-hover', 'true');
          }
          cur.hoveredZone = found;
        });
      }
    },

    onEnd(ev) {
      const a = this.active;
      if (!a || a.mode !== 'pointer' || ev.pointerId !== a.pointerId) return;
      this._finish();
    },

    _finish() {
      const a = this.active;
      if (!a) return;
      // Flush any pending rAF hit-test synchronously so fast flick-drops never miss!
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = 0;
        if (this._pendingPt && a.dragging) {
          const targetDropType = this._targetDropTypeFor(a.kind);
          if (targetDropType) {
            const under = document.elementsFromPoint(this._pendingPt.cx, this._pendingPt.cy);
            let found = null;
            for (const node of under) {
              const z = node.closest ? node.closest(`[data-drop-type="${targetDropType}"]`) : null;
              if (z) { found = z; break; }
            }
            a.hoveredZone = found;
          }
        }
      }
      const wasDragging = a.dragging;
      const zone = a.hoveredZone;
      const kind = a.kind;
      const val = a.value;
      // Animate smooth spring-return if dropped outside any valid drop zone!
      this.cleanup(wasDragging && !zone);
      if (!wasDragging) return;

      const blockClick = (ce) => { ce.preventDefault(); ce.stopPropagation(); };
      window.addEventListener('click', blockClick, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', blockClick, { capture: true }), 120);

      if (zone) {
        const dropVal = zone.getAttribute('data-drop-value');
        if (kind === 'sorting') Player.handleSortDrop(val, dropVal, zone);
        else if (kind === 'matching') Player.handleMatchDrop(Number(val), dropVal, zone);
        else if (kind === 'seq') { sfx('playSnap'); Player.handleSeqDrop(val, Number(dropVal)); }
        else if (kind === 'word') { sfx('playSnap'); Player.tapWordTile(Number(val)); }
        else if (kind === 'counter') { sfx('playSnap'); Player.toggleCounterPick(Number(val)); }
        else if (kind === 'ordering') { sfx('playSnap'); Player.reorderItem(Number(val), Number(dropVal)); }
      }
    },

    onCancel(ev) {
      if (this.active && this.active.mode === 'pointer' && ev.pointerId === this.active.pointerId) this.cleanup(true);
    },

    cleanup(animateReturn) {
      const a = this.active;
      if (this._rafId) { cancelAnimationFrame(this._rafId); this._rafId = 0; }
      this._pendingPt = null;
      document.body.style.overflow = this._savedBodyOverflow || '';
      if (!a) return;
      if (Array.isArray(a.hintedZones)) {
        a.hintedZones.forEach(z => z.classList.remove('myro-drop-hint'));
      }
      if (a.hoveredZone) {
        a.hoveredZone.classList.remove('myro-drop-active');
        a.hoveredZone.removeAttribute('data-drop-hover');
      }
      const ghost = a.ghost;
      const srcEl = a.el;
      this.active = null;

      if (ghost && animateReturn && !prefersReducedMotion()) {
        // Smooth spring-return back to source coordinates so dropped items never abruptly vanish!
        const targetRect = srcEl && srcEl.isConnected ? srcEl.getBoundingClientRect() : { left: a.originLeft, top: a.originTop };
        ghost.classList.add('myro-drag-ghost-returning');
        requestAnimationFrame(() => {
          ghost.style.transform = `translate3d(${targetRect.left}px, ${targetRect.top}px, 0) scale(1) rotate(0deg)`;
          ghost.style.opacity = '0.2';
        });
        setTimeout(() => {
          ghost.remove();
          if (srcEl) srcEl.classList.remove('myro-dragging-source');
        }, 200);
      } else {
        if (ghost) ghost.remove();
        if (srcEl) srcEl.classList.remove('myro-dragging-source');
      }
    }
  };

  // ===========================================================================
  // QUESTION VISUAL SCENE RENDERER
  // ===========================================================================
  function renderQuestionVisual(visual, gradeNum) {
    if (!visual) return '';
    const sz = gradeNum <= 2 ? 52 : 42;
    // Support Teacher Homework `visualCue` objects too!
    if (visual.type === 'count-objects') {
      const cnt = Math.max(1, Math.min(12, Number(visual.count || 5)));
      return `
        <div class="flex flex-col items-center gap-2 p-4 rounded-2xl bg-amber-50/75 dark:bg-amber-950/30 border-2 border-amber-200 dark:border-amber-800">
          <div class="flex flex-wrap items-center justify-center gap-2.5">
            ${Array.from({ length: cnt }, () => `<div class="p-1.5 rounded-xl bg-white dark:bg-surface-900 border border-amber-200 shadow-2xs">${getIllustration(visual.item || 'mango', sz)}</div>`).join('')}
          </div>
          ${visual.caption ? `<span class="text-xs font-extrabold text-amber-900 dark:text-amber-200">${esc(visual.caption)}</span>` : ''}
        </div>
      `;
    }
    if (visual.type === 'compare-groups') {
      const lCnt = Math.max(1, Math.min(10, Number(visual.leftCount || 5)));
      const rCnt = Math.max(1, Math.min(10, Number(visual.rightCount || 3)));
      return `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-amber-50/70 border-2 border-amber-200">
          <div class="p-3 rounded-xl bg-white border border-amber-200 text-center space-y-2">
            <div class="text-xs font-black text-amber-900">${esc(visual.leftLabel || 'Basket A')}</div>
            <div class="flex flex-wrap justify-center gap-1.5">${Array.from({ length: lCnt }, () => getIllustration(visual.item || 'apple', 38)).join('')}</div>
          </div>
          <div class="p-3 rounded-xl bg-white border border-teal-200 text-center space-y-2">
            <div class="text-xs font-black text-teal-900">${esc(visual.rightLabel || 'Basket B')}</div>
            <div class="flex flex-wrap justify-center gap-1.5">${Array.from({ length: rCnt }, () => getIllustration(visual.item || 'apple', 38)).join('')}</div>
          </div>
        </div>
      `;
    }
    if (visual.type === 'pattern-row' && Array.isArray(visual.items)) {
      return `
        <div class="flex flex-wrap items-center justify-center gap-2.5 p-4 rounded-2xl bg-sky-50/80 border-2 border-sky-200">
          ${visual.items.map(it => it === '?'
            ? `<div class="w-14 h-14 rounded-2xl border-2 border-dashed border-teal-500 bg-white flex items-center justify-center text-2xl font-black text-teal-700">?</div>`
            : `<div class="p-2 rounded-2xl bg-white border border-sky-200 shadow-2xs">${getIllustration(it, 42)}</div>`
          ).join('')}
        </div>
      `;
    }
    if (visual.type === 'single-picture' && visual.item) {
      return `
        <div class="flex flex-col items-center gap-1.5 py-2">
          <div class="p-3.5 rounded-2xl bg-amber-50/85 border-2 border-amber-200 shadow-2xs">${getIllustration(visual.item, 68)}</div>
          ${visual.caption ? `<span class="text-xs font-extrabold text-amber-900">${esc(visual.caption)}</span>` : ''}
        </div>
      `;
    }

    if (!visual.kind) return '';
    if (visual.layout === 'group-add') {
      const left = Math.max(1, Math.min(10, Number(visual.leftCount || 1)));
      const right = Math.max(1, Math.min(10, Number(visual.rightCount || 1)));
      return `
        <div class="flex flex-wrap items-center justify-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-amber-50/85 via-white to-teal-50/85 dark:from-amber-950/30 dark:via-surface-900 dark:to-teal-950/30 border-2 border-amber-200 dark:border-amber-800">
          <div class="flex flex-wrap items-center justify-center gap-1.5 p-2.5 rounded-xl bg-white dark:bg-surface-900 border border-amber-200 shadow-2xs">
            ${Array.from({ length: left }, () => getIllustration(visual.kind, sz)).join('')}
          </div>
          <span class="w-10 h-10 rounded-full bg-teal-600 text-white text-2xl font-black flex items-center justify-center shadow-xs">${esc(visual.op || '+')}</span>
          <div class="flex flex-wrap items-center justify-center gap-1.5 p-2.5 rounded-xl bg-white dark:bg-surface-900 border border-teal-200 shadow-2xs">
            ${Array.from({ length: right }, () => getIllustration(visual.kind, sz)).join('')}
          </div>
        </div>
      `;
    }
    if (visual.layout === 'take-away') {
      const total = Math.max(1, Math.min(12, Number(visual.totalCount || 5)));
      const away = Math.max(0, Math.min(total, Number(visual.takeAway || 1)));
      const keep = total - away;
      return `
        <div class="flex flex-wrap items-center justify-center gap-2 p-4 rounded-2xl bg-amber-50/75 border-2 border-amber-200">
          ${Array.from({ length: keep }, () => `<div class="p-1.5 rounded-xl bg-white border border-emerald-200 shadow-2xs">${getIllustration(visual.kind, sz)}</div>`).join('')}
          ${Array.from({ length: away }, () => `<div class="relative p-1.5 rounded-xl bg-rose-50/80 border border-dashed border-rose-300 opacity-50">${getIllustration(visual.kind, sz)}<span class="absolute inset-0 flex items-center justify-center text-2xl font-black text-rose-600 pointer-events-none">✕</span></div>`).join('')}
        </div>
      `;
    }
    if (visual.layout === 'grid') {
      const cnt = Math.max(1, Math.min(12, Number(visual.count || 1)));
      return `
        <div class="flex flex-wrap items-center justify-center gap-2.5 p-4 rounded-2xl bg-amber-50/75 border-2 border-amber-200">
          ${Array.from({ length: cnt }, () => `<div class="p-1.5 rounded-xl bg-white border border-amber-200 shadow-2xs">${getIllustration(visual.kind, sz)}</div>`).join('')}
        </div>
      `;
    }
    return `
      <div class="flex items-center justify-center py-2">
        <div class="p-3.5 rounded-2xl bg-amber-50/85 border-2 border-amber-200 shadow-2xs">${getIllustration(visual.kind, 68)}</div>
      </div>
    `;
  }

  // ===========================================================================
  // CELEBRATION BANNER & PROFESSIONALLY ILLUSTRATED BADGE OVERLAY
  // ===========================================================================
  function renderCelebrationBanner(fb, gradeNum) {
    const style = fb.celebrationStyle || 'star-burst';
    const art = style === 'trophy-bounce'
      ? `<div class="myro-star-pop flex-shrink-0">${getIllustration('trophy', 48)}</div>`
      : (style === 'confetti-pop'
        ? `<div class="myro-star-pop flex-shrink-0">${getIllustration('sparkles', 46)}</div>`
        : `<div class="myro-star-pop flex-shrink-0">${getIllustration('star', 46)}</div>`);

    return `
      <div id="primary-q-feedback" role="status" aria-live="polite" data-feedback-status="correct"
        class="p-4 rounded-2xl border-2 bg-gradient-to-r from-emerald-50 via-amber-50/75 to-teal-50 dark:from-emerald-950/60 dark:to-teal-950/60 border-emerald-400 text-emerald-950 dark:text-emerald-100 flex items-start gap-3.5 shadow-sm myro-star-pop">
        ${art}
        <div class="space-y-1 min-w-0 flex-1">
          <div class="text-sm sm:text-base font-black text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <span aria-hidden="true">✓</span>
            <span>${esc(fb.encouragement || 'Well done! You got it right!')}</span>
          </div>
          ${fb.explanation ? `<p class="text-xs sm:text-sm font-semibold opacity-90 leading-relaxed">${esc(fb.explanation)}</p>` : ''}
        </div>
      </div>
    `;
  }

  function renderCelebrationBadgeSvg(badge, size) {
    const s = size || 134;
    if (global.MyroIllustrations && typeof global.MyroIllustrations.renderBadgeArtworkSvg === 'function') {
      return `<div class="rounded-full myro-badge-halo inline-flex items-center justify-center p-1">${global.MyroIllustrations.renderBadgeArtworkSvg(badge, s, true)}</div>`;
    }
    return getIllustration('trophy', s);
  }

  const BadgeCelebration = {
    queue: [],
    onDoneCallback: null,

    show(badges, onDone) {
      ensurePlayerStyles();
      const arr = Array.isArray(badges) ? badges.filter(Boolean) : [];
      if (!arr.length) {
        if (typeof onDone === 'function') onDone();
        return;
      }
      this.queue = [...arr];
      this.onDoneCallback = onDone || null;
      this.renderCurrent();
    },

    renderCurrent() {
      const old = document.getElementById('myro-badge-celebration-overlay');
      if (old) old.remove();
      const badge = this.queue[0];
      if (!badge) {
        if (typeof this.onDoneCallback === 'function') this.onDoneCallback();
        return;
      }

      const gNum = Number(Player.session?.gradeNum || document.body.dataset.gradeNumber || 1);
      const badgeSvg = renderCelebrationBadgeSvg(badge, 134);
      const xpCredited = Number(badge.xpCredited || badge.xpReward || 25);
      const remaining = this.queue.length - 1;
      const overlay = document.createElement('div');
      overlay.id = 'myro-badge-celebration-overlay';
      overlay.setAttribute('data-badge-celebration', '1');
      overlay.className = 'fixed inset-0 z-[95] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4';
      overlay.innerHTML = `
        <div class="w-full max-w-md rounded-3xl bg-gradient-to-b from-amber-50 via-white to-teal-50 dark:from-surface-900 dark:via-surface-900 dark:to-teal-950/60 border-4 border-amber-400 shadow-2xl p-6 sm:p-8 text-center space-y-5 myro-badge-zoom">
          <div class="flex items-center justify-center gap-2">
            <span class="px-4 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-black uppercase tracking-wider shadow-xs">★ New Badge Unlocked! ★</span>
          </div>
          <div class="relative flex items-center justify-center gap-3 py-1">
            <div class="myro-star-pop">${badgeSvg}</div>
            <div class="hidden sm:block">${getMaturingCompanion(gNum, 'celebrate', 74)}</div>
          </div>
          <div class="space-y-1.5">
            <h2 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">${esc(badge.title || 'New Achievement')}</h2>
            <p class="text-sm font-semibold text-surface-600 dark:text-surface-300 leading-relaxed">${esc(badge.desc || badge.criteria || 'You completed real learning work to earn this special badge!')}</p>
          </div>
          <div class="flex items-center justify-center gap-3 flex-wrap">
            <span class="px-4 py-2 rounded-2xl bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-300 text-amber-900 dark:text-amber-200 text-sm font-black">+2 ★ Bonus Stars</span>
            <span class="px-4 py-2 rounded-2xl bg-teal-100 dark:bg-teal-950/70 border-2 border-teal-300 text-teal-900 dark:text-teal-200 text-sm font-black">+${xpCredited} XP</span>
          </div>
          <button type="button" id="btn-badge-celebration-continue" onclick="MyroPrimaryPlayer.nextBadgeCelebration()"
            class="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-base font-black shadow-md hover:scale-[1.01] transition">
            ${remaining > 0 ? `See Next Badge (${remaining} more) →` : 'Awesome! Keep Learning →'}
          </button>
        </div>
      `;
      document.body.appendChild(overlay);
      spawnCelebrationParticles(overlay.firstElementChild);
      sfx('playBadge');
    },

    next() {
      this.queue.shift();
      if (this.queue.length > 0) this.renderCurrent();
      else {
        const old = document.getElementById('myro-badge-celebration-overlay');
        if (old) old.remove();
        if (typeof this.onDoneCallback === 'function') this.onDoneCallback();
      }
    }
  };

  // ===========================================================================
  // NORMALIZE TEACHER HOMEWORK QUESTION -> UNIFIED PLAYER QUESTION FORMAT
  // ===========================================================================
  function normalizeHomeworkQuestion(q, idx, gradeNum) {
    const rawType = String(q.questionType || q.type || 'multiple-choice').toLowerCase().replace(/_/g, '-');
    const id = q.id || `hwq_${idx + 1}`;
    const base = {
      id,
      rawHomeworkQuestion: q,
      gradeNum,
      prompt: q.prompt || `Question ${idx + 1}`,
      passage: q.passage || null,
      context: q.context || null,
      hint: q.hint || '',
      explanation: q.explanation || '',
      marks: Number(q.marks || q.maxMarks || 2),
      visual: q.visual || q.visualCue || null
    };

    if (rawType === 'sorting' && q.payload && Array.isArray(q.payload.buckets)) {
      return {
        ...base,
        questionType: 'sorting',
        payload: {
          buckets: q.payload.buckets.map(b => ({ id: b.id, label: b.label, visualKind: b.visualKind || null, subtitle: b.subtitle || '' })),
          items: (q.payload.items || []).map(it => ({ id: it.id, label: it.label, visualKind: it.visualKind || null, bucket: it.bucket }))
        }
      };
    }

    if (rawType === 'matching') {
      let leftItems = [];
      let rightVisualItems = [];
      let pairsArr = [];
      if (Array.isArray(q.matchingLeft) && Array.isArray(q.matchingRightOptions)) {
        leftItems = q.matchingLeft.map((txt, i) => ({
          idx: i,
          text: typeof txt === 'object' ? (txt.text || txt.left) : String(txt),
          visualKind: (typeof txt === 'object' ? txt.visualKind : (q.matchingLeftVisuals && q.matchingLeftVisuals[i])) || null
        }));
        rightVisualItems = q.matchingRightOptions.map((txt, i) => ({
          text: typeof txt === 'object' ? (txt.text || txt.right) : String(txt),
          visualKind: (typeof txt === 'object' ? txt.visualKind : (q.matchingRightVisuals && q.matchingRightVisuals[i])) || null
        }));
      } else {
        pairsArr = Array.isArray(q.payload?.pairs)
          ? q.payload.pairs
          : (Array.isArray(q.pairs)
            ? q.pairs.map(p => ({ left: p.key || p.left || p.item, leftVisual: p.leftVisual || null, right: p.val || p.right || p.match, rightVisual: p.rightVisual || null }))
            : (q.pairs && typeof q.pairs === 'object'
              ? Object.entries(q.pairs).map(([k, v]) => ({ left: k, right: v }))
              : []));
        leftItems = pairsArr.map((p, i) => ({ idx: i, text: p.left, visualKind: p.leftVisual || null }));
        const r = pairsArr.map(p => ({ text: p.right, visualKind: p.rightVisual || null }));
        if (r.length > 1) { const first = r.shift(); r.push(first); }
        rightVisualItems = r;
      }
      return {
        ...base,
        questionType: 'matching',
        payload: { leftItems, rightItems: rightVisualItems.map(r => r.text), rightVisualItems, pairs: pairsArr }
      };
    }

    if (rawType === 'visual-counter' && q.payload) {
      return { ...base, questionType: 'visual-counter', payload: { ...q.payload } };
    }

    if (rawType === 'picture-select' && q.payload && Array.isArray(q.payload.choices)) {
      return { ...base, questionType: 'picture-select', payload: { ...q.payload } };
    }

    if (rawType === 'number-sequence' && q.payload && Array.isArray(q.payload.sequence)) {
      return { ...base, questionType: 'number-sequence', payload: { ...q.payload } };
    }

    if (rawType === 'word-builder' && q.payload && Array.isArray(q.payload.tiles)) {
      return {
        ...base,
        questionType: 'word-builder',
        payload: { ...q.payload, wordLength: q.payload.wordLength || String(q.payload.targetWord || q.correctAnswer || '').length }
      };
    }

    if (rawType === 'ordering' && (Array.isArray(q.orderingItems) || Array.isArray(q.correctOrder))) {
      const items = Array.isArray(q.orderingItems) ? [...q.orderingItems] : [...q.correctOrder].reverse();
      return { ...base, questionType: 'ordering', payload: { items, correctOrder: q.correctOrder || null } };
    }

    if (rawType === 'multi-select' || rawType === 'multiple-select') {
      return { ...base, questionType: 'multi-select', payload: { options: q.options || [] } };
    }

    if (rawType === 'written' || rawType === 'extended-response') {
      return { ...base, questionType: 'written', payload: { rubric: q.rubric || '' } };
    }

    if (rawType === 'fill-in-blank' || rawType === 'numerical' || rawType === 'short-answer') {
      return {
        ...base,
        questionType: 'short-answer',
        payload: {
          placeholder: q.unit ? `Enter answer (${q.unit})` : 'Type your answer here...',
          unit: q.unit || '',
          acceptedAnswers: q.acceptableAnswers || q.acceptedAnswers || (q.correctAnswer ? [String(q.correctAnswer)] : [])
        }
      };
    }

    if (rawType === 'true-false') {
      return {
        ...base,
        questionType: 'true-false',
        payload: { statement: q.statement || q.payload?.statement || '' }
      };
    }

    if (rawType === 'picture-reading' || rawType === 'comprehension') {
      return {
        ...base,
        passage: q.passage || q.payload?.passage || null,
        questionType: 'picture-reading',
        payload: { passage: q.passage || q.payload?.passage || '', options: q.options || q.payload?.options || [] }
      };
    }

    if (rawType === 'puzzle') {
      return {
        ...base,
        questionType: 'puzzle',
        payload: { options: q.options || q.payload?.options || [] }
      };
    }

    // Default MCQ
    const opts = Array.isArray(q.options) ? q.options : (Array.isArray(q.payload?.options) ? q.payload.options : ['True', 'False']);
    return {
      ...base,
      questionType: 'mcq',
      payload: { options: opts }
    };
  }

  // ===========================================================================
  // STRICT ONE-QUESTION-AT-A-TIME INTERACTIVE PLAYER (3 Modes: adventure, preview, homework)
  // ===========================================================================
  const Player = {
    mode: 'adventure', // 'adventure' | 'preview' | 'homework'
    session: null,
    localInput: null,
    feedback: null,
    microFeedback: null, // live per-drop feedback banner for sorting & matching!
    hintVisible: false,
    busy: false,
    completionData: null,
    cooldownData: null,
    exhaustedData: null,
    _dropLock: false,
    hostPortal: 'student',
    // For preview & homework modes:
    hwQuestions: [],
    hwIndex: 0,
    hwAnswers: {},
    hwMeta: null,
    hwCallbacks: null,
    hwSubmitResult: null,
    hwStartedAtMs: 0,

    _getActiveQuestion() {
      if (this.mode === 'adventure') return this.session?.currentQuestion || null;
      return this.hwQuestions[this.hwIndex] || null;
    },

    _getGradeNum() {
      if (this.mode === 'adventure') return Number(this.session?.gradeNum || 1);
      return Number(this.hwMeta?.gradeNum || 1);
    },

    _initLocalInput(q, savedDraft) {
      if (!q) return null;
      const t = q.questionType;
      const p = q.payload || {};
      if (t === 'visual-counter') {
        if (savedDraft && Array.isArray(savedDraft.collected)) return { collected: [...savedDraft.collected] };
        if (savedDraft && typeof savedDraft.count === 'number') return { collected: Array.from({ length: savedDraft.count }, (_, i) => i) };
        return { collected: [] };
      }
      if (t === 'picture-select' || t === 'mcq' || t === 'true-false' || t === 'picture-reading' || t === 'puzzle') {
        return { selected: (savedDraft && savedDraft.selected !== undefined) ? savedDraft.selected : (typeof savedDraft === 'string' ? savedDraft : null) };
      }
      if (t === 'multi-select') {
        return { selectedList: Array.isArray(savedDraft) ? [...savedDraft] : [] };
      }
      if (t === 'short-answer' || t === 'written') {
        return { text: typeof savedDraft === 'string' ? savedDraft : (savedDraft?.text || '') };
      }
      if (t === 'word-builder') {
        return { usedIndices: Array.isArray(savedDraft?.usedIndices) ? [...savedDraft.usedIndices] : [] };
      }
      if (t === 'number-sequence') {
        const blanks = [];
        (p.sequence || []).forEach((v, i) => { if (v === null) blanks.push(i); });
        const filled = (savedDraft && savedDraft.filled && typeof savedDraft.filled === 'object') ? { ...savedDraft.filled } : {};
        const firstEmpty = blanks.find(i => !filled[i]);
        return { filled, activeBlank: firstEmpty !== undefined ? firstEmpty : (blanks[0] ?? null), blanks };
      }
      if (t === 'matching') {
        return {
          selectedLeft: null,
          matches: (savedDraft && savedDraft.matches && typeof savedDraft.matches === 'object') ? { ...savedDraft.matches } : {},
          confirmedLefts: (savedDraft && savedDraft.confirmedLefts && typeof savedDraft.confirmedLefts === 'object') ? { ...savedDraft.confirmedLefts } : {}
        };
      }
      if (t === 'sorting') {
        return {
          selectedItemId: null,
          placements: (savedDraft && savedDraft.placements && typeof savedDraft.placements === 'object') ? { ...savedDraft.placements } : {},
          confirmedIds: (savedDraft && savedDraft.confirmedIds && typeof savedDraft.confirmedIds === 'object') ? { ...savedDraft.confirmedIds } : {}
        };
      }
      if (t === 'ordering') {
        return { order: Array.isArray(savedDraft) && savedDraft.length ? [...savedDraft] : [...(p.items || [])] };
      }
      return {};
    },

    _hasAnswerReady() {
      const q = this._getActiveQuestion();
      if (!q || !this.localInput) return false;
      const t = q.questionType;
      const p = q.payload || {};
      if (t === 'visual-counter') return true;
      if (t === 'picture-select' || t === 'mcq' || t === 'true-false' || t === 'picture-reading' || t === 'puzzle') return this.localInput.selected !== null && this.localInput.selected !== undefined && String(this.localInput.selected).length > 0;
      if (t === 'multi-select') return (this.localInput.selectedList || []).length > 0;
      if (t === 'short-answer' || t === 'written') return String(this.localInput.text || '').trim().length > 0;
      if (t === 'word-builder') return (this.localInput.usedIndices || []).length > 0;
      if (t === 'number-sequence') return (this.localInput.blanks || []).every(i => Boolean(this.localInput.filled[i]));
      if (t === 'matching') return Object.keys(this.localInput.matches || {}).length >= (p.leftItems || []).length;
      if (t === 'sorting') return Object.keys(this.localInput.placements || {}).length >= (p.items || []).length;
      if (t === 'ordering') return (this.localInput.order || []).length >= 2;
      return false;
    },

    _extractSubmittedAnswer() {
      const q = this._getActiveQuestion();
      if (!q || !this.localInput) return null;
      const t = q.questionType;
      const p = q.payload || {};
      if (t === 'visual-counter') return { count: (this.localInput.collected || []).length };
      if (t === 'picture-select' || t === 'mcq' || t === 'true-false' || t === 'picture-reading' || t === 'puzzle') return this.localInput.selected;
      if (t === 'multi-select') return [...(this.localInput.selectedList || [])];
      if (t === 'short-answer' || t === 'written') return String(this.localInput.text || '').trim();
      if (t === 'word-builder') return (this.localInput.usedIndices || []).map(i => (p.tiles || [])[i] || '').join('');
      if (t === 'number-sequence') return { ...(this.localInput.filled || {}) };
      if (t === 'matching') return { ...(this.localInput.matches || {}) };
      if (t === 'sorting') return { ...(this.localInput.placements || {}) };
      if (t === 'ordering') return [...(this.localInput.order || [])];
      return null;
    },

    _extractHomeworkSubmissionValue(q, input) {
      if (!q || !input) return null;
      const t = q.questionType;
      const p = q.payload || {};
      if (t === 'mcq' || t === 'picture-reading' || t === 'puzzle') {
        const idx = (p.options || []).indexOf(input.selected);
        return idx >= 0 ? idx : input.selected;
      }
      if (t === 'true-false') return input.selected;
      if (t === 'multi-select') return [...(input.selectedList || [])];
      if (t === 'matching') {
        // Teacher homework grading expects { LeftLabel: RightLabel }!
        const out = {};
        (p.leftItems || []).forEach(li => {
          if (input.matches && input.matches[li.idx] !== undefined) out[li.text] = input.matches[li.idx];
        });
        return out;
      }
      if (t === 'sorting') return { ...(input.placements || {}) };
      if (t === 'visual-counter') return { count: (input.collected || []).length };
      if (t === 'number-sequence') return { ...(input.filled || {}) };
      if (t === 'word-builder') return (input.usedIndices || []).map(i => (p.tiles || [])[i] || '').join('');
      if (t === 'picture-select') return input.selected;
      if (t === 'ordering') return [...(input.order || [])];
      if (t === 'short-answer' || t === 'written') return String(input.text || '').trim();
      return null;
    },

    closeAllModals() {
      ['myro-primary-world-modal', 'myro-primary-player-modal', 'indep-learning-area-modal', 'indep-lesson-player-modal'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
    },

    async saveAndExit() {
      if (this.mode === 'adventure' && this.session && this.localInput && !(this.feedback && this.feedback.finalized)) {
        try {
          await fetch(`/api/primary/sessions/${encodeURIComponent(this.session.sessionId)}/draft`, {
            method: 'POST',
            headers: getAuthHeaders(true),
            credentials: 'include',
            body: JSON.stringify({ draft: this.localInput })
          });
        } catch (_e) {}
      } else if (this.mode === 'homework' && this.hwMeta && this.hwMeta.assignmentId) {
        this._persistCurrentHomeworkDraft();
        try {
          await fetch('/api/assignments/save-progress', {
            method: 'POST',
            headers: getAuthHeaders(true),
            credentials: 'include',
            body: JSON.stringify({
              assignmentId: this.hwMeta.assignmentId,
              answers: this._buildAllHomeworkAnswersPayload(),
              currentQuestionIndex: this.hwIndex
            })
          });
        } catch (_e) {}
      }
      const m = document.getElementById('myro-primary-player-modal');
      if (m) m.remove();
    },

    // =========================================================================
    // VISUAL LEARNING WORLD MAP (Mango Fruit Market, Nature Garden, etc.)
    // =========================================================================
    async openWorldStage(subjectId, opts) {
      ensurePlayerStyles();
      try { if (global.MyroSoundFX && typeof global.MyroSoundFX.syncFromServer === 'function') global.MyroSoundFX.syncFromServer(); } catch (_e) {}
      const celOv = document.getElementById('myro-badge-celebration-overlay');
      if (celOv) celOv.remove();
      this.hostPortal = (opts && opts.portal) || (window.location.pathname.includes('independent') ? 'independent' : 'student');
      const gradeParam = (opts && opts.grade) || document.body.dataset.gradeNumber || '';
      const qStr = gradeParam ? `?grade=${encodeURIComponent('Grade ' + String(gradeParam).replace(/\D/g, ''))}` : '';

      try {
        const res = await fetch(`/api/primary/world/${encodeURIComponent(subjectId)}${qStr}`, {
          headers: getAuthHeaders(false),
          credentials: 'include'
        });
        const data = await res.json();
        if (!res.ok || !data.success || !data.world) {
          alert(data.error || 'Could not open this learning world right now.');
          return;
        }
        if (data.world.serverNowMs) syncServerClock(data.world.serverNowMs);
        this.renderWorldStageModal(data.world);
      } catch (e) {
        console.error('[PrimaryPlayer] openWorldStage error:', e);
      }
    },

    renderWorldStageModal(w) {
      const old = document.getElementById('myro-primary-world-modal');
      if (old) old.remove();
      const g = Number(w.gradeNum || 1);
      const pres = w.presentation || {};
      const prim = w.primaryActivity || {};
      const worldMeta = getWorldMeta(w.subjectKey, g);
      const sceneSvg = getWorldScene(w.subjectKey, g);
      const miaSvg = getMaturingCompanion(g, 'happy', g <= 2 ? 78 : 66);
      const isDarkHero = g >= 4;

      const startBtnLabel = prim.resumable
        ? `Keep Playing (Question ${prim.resumeQuestionNumber} of ${prim.resumeTotalQuestions}) →`
        : (g <= 2 ? 'Start Playing →' : (g === 3 ? 'Start Next Adventure →' : (g === 4 ? 'Start Exploration →' : 'Begin Challenge →')));

      const heroBg = g === 5
        ? 'bg-gradient-to-r from-[#0F3D56] via-[#126273] to-[#128F88] text-white border-[#0F3D56]'
        : (g === 4
          ? 'bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 text-white border-emerald-700'
          : `bg-gradient-to-br ${worldMeta.themeBg || 'from-amber-50 via-teal-50 to-emerald-50'} dark:from-teal-950/60 dark:to-surface-900 border-teal-300 text-surface-900 dark:text-white`);

      const modal = document.createElement('div');
      modal.id = 'myro-primary-world-modal';
      modal.setAttribute('data-primary-world-stage', `grade-${g}`);
      modal.setAttribute('data-visual-world-map', worldMeta.worldName);
      modal.className = 'fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto';
      modal.innerHTML = `
        <div class="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-surface-900 border-2 border-surface-200 dark:border-surface-800 shadow-2xl p-5 sm:p-7 space-y-6">
          <!-- Top Bar -->
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-3.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs font-black uppercase tracking-wider">
                ${esc(w.grade)} • ${esc(w.subjectName)}
              </span>
              <span class="px-3 py-1 rounded-full ${worldMeta.accentBadge || 'bg-amber-100 text-amber-900 border-amber-300'} border text-xs font-black">
                ${esc(worldMeta.worldName)}
              </span>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              ${renderSfxToggle('btn-world-sfx-toggle', true)}
              <button type="button" onclick="document.getElementById('myro-primary-world-modal')?.remove()" class="px-3.5 py-2 rounded-xl bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 text-surface-700 dark:text-surface-200 text-xs font-extrabold transition">
                ← Back
              </button>
            </div>
          </div>

          <!-- Visual Learning World Hero Banner + Mia Companion Welcome -->
          <div class="rounded-3xl ${heroBg} border-2 p-5 sm:p-6 shadow-sm space-y-4">
            ${sceneSvg ? `<div class="overflow-hidden rounded-2xl border ${isDarkHero ? 'border-white/25' : 'border-amber-200/80'} shadow-2xs">${sceneSvg}</div>` : ''}
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div class="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 min-w-0">
                <div class="p-1.5 rounded-full bg-white shadow-md border-2 border-amber-300 flex-shrink-0">${miaSvg}</div>
                <div class="space-y-1.5 min-w-0">
                  <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${esc(pres.headline || worldMeta.worldName)}</h2>
                  <p class="text-sm sm:text-base font-semibold ${isDarkHero ? 'text-teal-50/95' : 'text-surface-700 dark:text-surface-200'}">${esc(getCompanionLine(g, 'world'))}</p>
                  <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl ${isDarkHero ? 'bg-white/15 text-amber-200' : 'bg-white/85 dark:bg-surface-900/80 text-teal-800 dark:text-teal-200 border border-teal-200/80'} text-xs font-extrabold">
                    <span>✦</span><span>${esc(pres.discoverSummary || worldMeta.subtitle)}</span>
                  </div>
                </div>
              </div>
              <div class="flex flex-col items-center gap-1 px-5 py-3 rounded-2xl ${isDarkHero ? 'bg-white/15 border border-white/25' : 'bg-white dark:bg-surface-900 border-2 border-amber-300'} min-w-[126px] flex-shrink-0">
                <div class="flex items-center gap-1.5">
                  ${getIllustration('star', 28)}
                  <span class="text-2xl font-black ${isDarkHero ? 'text-amber-300' : 'text-amber-600'} font-mono">${Number(w.worldStarsEarned || 0)}</span>
                </div>
                <span class="text-[11px] font-extrabold uppercase tracking-wider ${isDarkHero ? 'text-teal-100' : 'text-amber-800 dark:text-amber-300'}">World Stars</span>
              </div>
            </div>

            <!-- Single Clear Start Playing CTA -->
            <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t ${isDarkHero ? 'border-white/15' : 'border-amber-200/70'}">
              <div class="text-xs sm:text-sm font-bold ${isDarkHero ? 'text-teal-100' : 'text-surface-700 dark:text-surface-200'}">
                Next stop: <span class="font-black">${esc(prim.title || w.subjectName)}</span> (${Number(prim.questionCount || 8)} interactive questions)
              </div>
              <button type="button" id="btn-world-start-playing"
                onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(w.subjectKey)}', category: '${esc(prim.category || 'adventure')}', topicSlug: '${esc(prim.topicSlug || '')}', activityKey: '${esc(prim.activityKey || 'adventure-set')}', title: '${esc(prim.title || w.subjectName)}' })"
                class="w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-2xl ${isDarkHero ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-[#128F88] hover:bg-[#0D756F] text-white'} text-base sm:text-lg font-black shadow-md hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 flex-shrink-0">
                <span>${esc(startBtnLabel)}</span>
              </button>
            </div>
          </div>

          <!-- Interactive Illustrated Destination Map -->
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <h3 class="${g <= 2 ? 'text-lg font-black' : 'text-base font-extrabold'} text-surface-900 dark:text-white">
                ${g <= 2 ? `Explore Stops in ${esc(worldMeta.worldName)}` : `Destinations in ${esc(worldMeta.worldName)}`}
              </h3>
              <span class="text-xs font-bold text-surface-500">Tap any destination to begin!</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${(w.activities || []).map((a, idx) => {
                const stars = a.completedOnce ? '★'.repeat(Math.min(3, Math.max(1, a.starsEarned))) + '☆'.repeat(Math.max(0, 3 - Math.min(3, Math.max(1, a.starsEarned)))) : '☆☆☆';
                const cardCls = a.cooldownActive
                  ? 'bg-amber-50/75 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                  : (a.resumable
                    ? 'bg-teal-50/75 dark:bg-teal-950/30 border-teal-400 dark:border-teal-700'
                    : 'bg-gradient-to-b from-white to-surface-50 dark:from-surface-900 dark:to-surface-950 border-surface-200 dark:border-surface-800 hover:border-teal-400 hover:shadow-md');
                const landmarkSvg = getDestinationLandmark(w.subjectKey, idx, 48);
                const liveCdTxt = a.cooldownActive && a.cooldownExpiresAtMs
                  ? formatCountdownText(a.cooldownExpiresAtMs - getServerNowEstimateMs(), g)
                  : (a.cooldownCountdownShort || '');
                return `
                  <div class="p-4 rounded-2xl border-2 ${cardCls} flex flex-col justify-between gap-3 transition" data-world-activity="${esc(a.activityKey)}">
                    <div class="space-y-2">
                      <div class="flex items-center justify-between gap-2">
                        <div class="p-2 rounded-2xl bg-white dark:bg-surface-900 border border-amber-200/90 shadow-2xs">${landmarkSvg}</div>
                        <div class="text-right">
                          <div class="text-sm font-black ${a.completedOnce ? 'text-amber-500' : 'text-surface-300'}">${stars}</div>
                          <span class="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-[10px] font-black text-teal-800 dark:text-teal-200">Stop ${idx + 1} • ${a.questionCount} Qs</span>
                        </div>
                      </div>
                      <h4 class="text-sm sm:text-base font-black text-surface-900 dark:text-white leading-snug">${esc(a.title)}</h4>
                      ${a.cooldownActive
                        ? `<p class="text-[11px] font-extrabold text-amber-900 dark:text-amber-200 bg-amber-100/80 dark:bg-amber-950/60 px-2.5 py-1.5 rounded-xl border border-amber-300"
                              data-live-cooldown-expires="${Number(a.cooldownExpiresAtMs || 0)}"
                              data-live-cooldown-grade="${g}"
                              data-live-cooldown-prefix="★ Ready in ">★ Ready in ${esc(liveCdTxt)}</p>`
                        : (a.resumable ? `<p class="text-[11px] font-bold text-teal-700 dark:text-teal-300">In progress — Question ${a.resumeQuestionNumber} of ${a.resumeTotalQuestions}</p>` : '')}
                    </div>
                    <button type="button"
                      onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(w.subjectKey)}', category: 'adventure', topicSlug: '${esc(a.topicSlug)}', activityKey: '${esc(a.activityKey)}', title: '${esc(a.title)}' })"
                      class="w-full min-h-[44px] py-2 px-3 rounded-xl ${a.cooldownActive ? 'bg-amber-200 hover:bg-amber-300 text-amber-950' : 'bg-[#128F88] hover:bg-[#0D756F] text-white'} text-xs font-black transition">
                      ${a.cooldownActive ? 'See Cooldown Timer ★' : (a.resumable ? 'Keep Playing →' : (g <= 2 ? "Visit Stop →" : 'Explore Now →'))}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- More Ways to Learn & Revision (Explicitly separates New Learning vs Revision & Review!) -->
          <div class="space-y-3 pt-2 border-t border-surface-100 dark:border-surface-800">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <h3 class="text-sm sm:text-base font-extrabold text-surface-900 dark:text-white">
                ${g === 1 ? 'Revision &amp; Practice Corner' : 'More Ways to Learn &amp; Revise'}
              </h3>
              <span class="text-[11px] font-bold text-surface-500">New Learning gives fresh questions • Revision reviews what you learned</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 ${g >= 2 ? 'lg:grid-cols-4' : ''} gap-3">
              ${(w.modes || []).filter(m => g >= 2 || m.id === 'remember' || m.id === 'learn-new').map(m => {
                const isRev = m.mode === 'revision' || m.id === 'remember' || m.id === 'practise';
                const badgeCls = isRev
                  ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-200';
                return `
                  <button type="button" data-world-mode="${esc(m.id)}" data-world-mode-type="${isRev ? 'revision' : 'normal'}"
                    onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(w.subjectKey)}', category: '${esc(m.id)}', activityKey: '${esc(m.activityKey)}', title: '${esc(w.subjectName)} — ${esc(m.title)}' })"
                    class="p-3.5 rounded-2xl bg-white dark:bg-surface-950 border-2 ${m.cooldown ? 'border-amber-300 bg-amber-50/40' : (isRev ? 'border-indigo-200 dark:border-indigo-800 hover:border-indigo-400' : 'border-surface-200 dark:border-surface-800 hover:border-teal-400')} text-left flex flex-col justify-between gap-2 transition">
                    <div class="space-y-1">
                      <span class="inline-block px-2 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wider ${badgeCls}">
                        ${isRev ? '↻ Revision &amp; Review' : '✦ New Learning'}
                      </span>
                      <div class="text-xs font-black ${isRev ? 'text-indigo-800 dark:text-indigo-200' : 'text-teal-700 dark:text-teal-300'}">${esc(m.title)}</div>
                      <p class="text-[11px] text-surface-500 leading-snug">${esc(m.subtitle)}</p>
                    </div>
                    <span class="text-[11px] font-black ${m.cooldown ? 'text-amber-700' : 'text-surface-700 dark:text-surface-200'}"
                      ${m.cooldown && m.cooldown.expiresAtMs ? `data-live-cooldown-expires="${Number(m.cooldown.expiresAtMs)}" data-live-cooldown-grade="${g}" data-live-cooldown-prefix="★ Ready in "` : ''}>
                      ${m.cooldown ? `★ Ready in ${esc(m.cooldown.countdownShort || '24h')}` : `${m.questionCount} Questions →`}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      startCooldownTicker();
    },

    // =========================================================================
    // START ADVENTURE SESSION (Mode: 'adventure')
    // =========================================================================
    async startActivity(params) {
      ensurePlayerStyles();
      const celOv = document.getElementById('myro-badge-celebration-overlay');
      if (celOv) celOv.remove();
      this.mode = 'adventure';
      this.busy = true;
      this.completionData = null;
      this.cooldownData = null;
      this.exhaustedData = null;
      this.feedback = null;
      this.microFeedback = null;
      this.hintVisible = false;
      this.hwSubmitResult = null;
      try { if (global.MyroSoundFX && typeof global.MyroSoundFX.syncFromServer === 'function') global.MyroSoundFX.syncFromServer(); } catch (_e) {}

      const wm = document.getElementById('myro-primary-world-modal');
      if (wm) wm.remove();
      const oldIndep = document.getElementById('indep-lesson-player-modal');
      if (oldIndep) oldIndep.remove();

      try {
        const res = await fetch('/api/primary/sessions/start', {
          method: 'POST',
          headers: getAuthHeaders(true),
          credentials: 'include',
          body: JSON.stringify(params || {})
        });
        const data = await res.json();
        this.busy = false;

        if (data.cooldown && data.cooldown.serverNowMs) syncServerClock(data.cooldown.serverNowMs);
        if (data.session && data.session.serverNowMs) syncServerClock(data.session.serverNowMs);

        if (res.status === 409 && data.code === 'COOLDOWN_ACTIVE') {
          this.cooldownData = data;
          this.session = null;
          this.renderPlayerModal();
          return;
        }
        if (data.code === 'ALL_QUESTIONS_COMPLETED' || data.exhausted) {
          this.exhaustedData = data;
          this.session = null;
          this.renderPlayerModal();
          return;
        }
        if (!res.ok || !data.success || !data.session) {
          alert(data.error || 'Could not start this activity right now.');
          return;
        }

        this.session = data.session;
        this.feedback = this.session.currentAnswerState || null;
        this.localInput = this._initLocalInput(this.session.currentQuestion, this.session.currentDraftState);
        this.renderPlayerModal();
      } catch (e) {
        this.busy = false;
        console.error('[PrimaryPlayer] startActivity error:', e);
      }
    },

    // =========================================================================
    // TEACHER LIVE STUDENT PREVIEW MODE (Mode: 'preview')
    // Lets teachers interact with EVERY drag-and-drop, visual match & question!
    // =========================================================================
    openHomeworkPreview({ grade, subject, title, instructions, questions }) {
      ensurePlayerStyles();
      const gMatch = String(grade || 'Grade 1').match(/\b([1-5])\b/);
      const gNum = gMatch ? Number(gMatch[1]) : 1;
      const qs = (Array.isArray(questions) ? questions : []).map((q, i) => normalizeHomeworkQuestion(q, i, gNum));
      if (!qs.length) {
        alert('Add at least one homework question first to preview the interactive student experience!');
        return;
      }
      this.mode = 'preview';
      this.session = null;
      this.completionData = null;
      this.cooldownData = null;
      this.hwSubmitResult = null;
      this.feedback = null;
      this.microFeedback = null;
      this.hintVisible = false;
      this.hwQuestions = qs;
      this.hwIndex = 0;
      this.hwAnswers = {};
      this.hwMeta = {
        gradeNum: gNum,
        grade: `Grade ${gNum}`,
        subjectName: subject || 'Homework',
        title: title || `Grade ${gNum} Interactive Homework`,
        instructions: instructions || '',
        isPreview: true
      };
      this.localInput = this._initLocalInput(this.hwQuestions[0], null);
      this.renderPlayerModal();
    },

    // =========================================================================
    // STUDENT INTERACTIVE TEACHER HOMEWORK MODE (Mode: 'homework')
    // Uses the EXACT same joyful UI & drag-and-drop for teacher assignments!
    // =========================================================================
    openTeacherAssignment(asg, { savedAnswers = {}, startIndex = 0, onSubmitted = null } = {}) {
      ensurePlayerStyles();
      const gMatch = String(asg.grade || document.body.dataset.gradeNumber || '1').match(/\b([1-5])\b/);
      const gNum = gMatch ? Number(gMatch[1]) : 1;
      const qs = (Array.isArray(asg.questions) ? asg.questions : []).map((q, i) => normalizeHomeworkQuestion(q, i, gNum));
      if (!qs.length) {
        alert('This homework has no questions yet.');
        return;
      }
      this.mode = 'homework';
      this.session = null;
      this.completionData = null;
      this.cooldownData = null;
      this.hwSubmitResult = null;
      this.feedback = null;
      this.microFeedback = null;
      this.hintVisible = false;
      this.hwQuestions = qs;
      this.hwIndex = Math.max(0, Math.min(qs.length - 1, Number(startIndex) || 0));
      this.hwAnswers = {};
      // Hydrate any previously saved answers into localInput drafts
      qs.forEach((nq, i) => {
        const raw = savedAnswers[nq.id] !== undefined ? savedAnswers[nq.id] : (savedAnswers[i] !== undefined ? savedAnswers[i] : savedAnswers[String(i)]);
        if (raw !== undefined && raw !== null) {
          if (nq.questionType === 'mcq' && typeof raw === 'number' && nq.payload.options[raw] !== undefined) {
            this.hwAnswers[i] = { selected: nq.payload.options[raw] };
          } else if (nq.questionType === 'matching' && typeof raw === 'object') {
            const matches = {};
            (nq.payload.leftItems || []).forEach(li => { if (raw[li.text] !== undefined) matches[li.idx] = raw[li.text]; });
            this.hwAnswers[i] = { selectedLeft: null, matches, confirmedLefts: {} };
          } else if (nq.questionType === 'sorting' && typeof raw === 'object') {
            this.hwAnswers[i] = { selectedItemId: null, placements: { ...raw }, confirmedIds: {} };
          } else if (nq.questionType === 'number-sequence' && typeof raw === 'object') {
            this.hwAnswers[i] = { filled: { ...raw } };
          } else {
            this.hwAnswers[i] = raw;
          }
        }
      });
      this.hwMeta = {
        assignmentId: asg.id,
        gradeNum: gNum,
        grade: `Grade ${gNum}`,
        subjectName: asg.subject || 'Homework',
        title: asg.title || 'My Homework',
        teacher: asg.teacher || 'Teacher',
        instructions: asg.instructions || asg.teacherNote || '',
        dueFormatted: asg.dueFormatted || asg.dueDate || '',
        isPreview: false
      };
      this.hwCallbacks = { onSubmitted };
      this.hwStartedAtMs = Date.now();
      this.localInput = this._initLocalInput(this.hwQuestions[this.hwIndex], this.hwAnswers[this.hwIndex]);
      this.renderPlayerModal();
    },

    _persistCurrentHomeworkDraft() {
      if (this.mode !== 'homework' && this.mode !== 'preview') return;
      if (this.localInput) {
        this.hwAnswers[this.hwIndex] = JSON.parse(JSON.stringify(this.localInput));
      }
    },

    _buildAllHomeworkAnswersPayload() {
      this._persistCurrentHomeworkDraft();
      const out = {};
      this.hwQuestions.forEach((q, i) => {
        const draft = this.hwAnswers[i];
        if (draft) {
          const val = this._extractHomeworkSubmissionValue(q, draft);
          if (val !== null && val !== undefined) {
            out[q.id] = val;
            out[String(i)] = val;
          }
        }
      });
      return out;
    },

    // =========================================================================
    // INTERACTIVE HANDLERS (DRAG-AND-DROP + TAP + KEYBOARD!)
    // =========================================================================
    toggleCounterPick(idx) {
      if (this.feedback?.finalized) return;
      const col = this.localInput.collected || [];
      const pos = col.indexOf(idx);
      if (pos >= 0) col.splice(pos, 1);
      else col.push(idx);
      this.localInput.collected = col;
      this.microFeedback = null;
      if (this.feedback && !this.feedback.finalized) this.feedback = null;
      this.renderPlayerModal();
    },

    selectOption(val) {
      if (this.feedback?.finalized) return;
      this.localInput.selected = val;
      if (this.feedback && !this.feedback.finalized) this.feedback = null;
      this.renderPlayerModal();
    },

    toggleMultiSelect(optIdx) {
      if (this.feedback?.finalized) return;
      const list = this.localInput.selectedList || [];
      const pos = list.indexOf(optIdx);
      if (pos >= 0) list.splice(pos, 1);
      else list.push(optIdx);
      this.localInput.selectedList = list;
      this.renderPlayerModal();
    },

    setShortAnswer(val) {
      if (this.feedback?.finalized) return;
      this.localInput.text = val;
      const btn = document.getElementById('primary-q-check-btn');
      if (btn) btn.disabled = !String(val || '').trim();
    },

    tapWordTile(tileIdx) {
      if (this.feedback?.finalized) return;
      if (!this.localInput.usedIndices.includes(tileIdx)) {
        this.localInput.usedIndices.push(tileIdx);
        if (this.feedback && !this.feedback.finalized) this.feedback = null;
        this.renderPlayerModal();
      }
    },

    removeWordSlot(pos) {
      if (this.feedback?.finalized) return;
      this.localInput.usedIndices.splice(pos, 1);
      this.renderPlayerModal();
    },

    clearWordBuilder() {
      if (this.feedback?.finalized) return;
      this.localInput.usedIndices = [];
      this.renderPlayerModal();
    },

    selectSeqBlank(seqIdx) {
      if (this.feedback?.finalized) return;
      this.localInput.activeBlank = seqIdx;
      this.renderPlayerModal();
    },

    pickSeqChoice(val) {
      if (this.feedback?.finalized) return;
      let target = this.localInput.activeBlank;
      if (target === null || target === undefined) {
        target = (this.localInput.blanks || []).find(i => !this.localInput.filled[i]) ?? (this.localInput.blanks || [])[0];
      }
      this.handleSeqDrop(val, target);
    },

    handleSeqDrop(val, blankIdx) {
      if (this.feedback?.finalized) return;
      if (blankIdx === undefined || blankIdx === null || !this.localInput.blanks.includes(Number(blankIdx))) return;
      this.localInput.filled[Number(blankIdx)] = String(val);
      const nextEmpty = (this.localInput.blanks || []).find(i => !this.localInput.filled[i]);
      this.localInput.activeBlank = nextEmpty !== undefined ? nextEmpty : Number(blankIdx);
      if (this.feedback && !this.feedback.finalized) this.feedback = null;
      this.renderPlayerModal();
    },

    moveOrderItem(pos, delta) {
      if (this.feedback?.finalized) return;
      const arr = this.localInput.order || [];
      const next = pos + delta;
      if (next < 0 || next >= arr.length) return;
      const tmp = arr[pos];
      arr[pos] = arr[next];
      arr[next] = tmp;
      if (this.feedback && !this.feedback.finalized) this.feedback = null;
      sfx('playSnap');
      this.renderPlayerModal();
    },

    reorderItem(fromIdx, toIdx) {
      if (this.feedback?.finalized) return;
      const arr = this.localInput.order || [];
      if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= arr.length || toIdx >= arr.length) return;
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
      if (this.feedback && !this.feedback.finalized) this.feedback = null;
      this.renderPlayerModal();
    },

    // --- SORTING: Real-Time Drag-and-Drop & Accessible Tap Placement ---
    selectSortItem(id) {
      if (this.feedback?.finalized) return;
      this.localInput.selectedItemId = this.localInput.selectedItemId === id ? null : id;
      this.renderPlayerModal();
    },

    placeSortItem(bucketId, draggedId) {
      const id = draggedId || this.localInput.selectedItemId;
      if (!id) return;
      this.handleSortDrop(id, bucketId);
    },

    async handleSortDrop(itemId, bucketId, dropEl) {
      if (this.feedback?.finalized || this._dropLock || !itemId || !bucketId) return;
      const q = this._getActiveQuestion();
      if (!q || q.questionType !== 'sorting') return;

      // Prevent duplicate placement into same bucket
      if (this.localInput.placements[itemId] === bucketId) return;

      // In Adventure Mode -> validate live with server (zero answer-key leak!)
      if (this.mode === 'adventure' && this.session) {
        this._dropLock = true;
        try {
          const res = await fetch(`/api/primary/sessions/${encodeURIComponent(this.session.sessionId)}/check-item`, {
            method: 'POST',
            headers: getAuthHeaders(true),
            credentials: 'include',
            body: JSON.stringify({ kind: 'sorting', itemId, bucketId })
          });
          const data = await res.json();
          this._dropLock = false;
          if (res.ok && data.success) {
            if (data.correct) {
              this.localInput.placements[itemId] = bucketId;
              this.localInput.confirmedIds[itemId] = true;
              this.localInput.selectedItemId = null;
              this.microFeedback = { type: 'correct', text: data.feedback };
              if (this.feedback && !this.feedback.finalized) this.feedback = null;
              sfx('playCorrect');
              this.renderPlayerModal();
              spawnCelebrationParticles(dropEl || document.querySelector(`[data-drop-value="${bucketId}"]`));
            } else {
              // Gentle bounce-back: item stays in tray so child can try the other basket!
              delete this.localInput.placements[itemId];
              this.localInput.selectedItemId = null;
              this.microFeedback = { type: 'retry', text: data.feedback, hint: data.hint, shakeId: itemId };
              sfx('playIncorrect');
              this.renderPlayerModal();
            }
            return;
          }
        } catch (_e) {
          this._dropLock = false;
        }
      }

      // In Teacher Preview Mode -> live instant validation against preview question's bucket key!
      if (this.mode === 'preview') {
        const target = (q.payload?.items || []).find(it => String(it.id) === String(itemId));
        if (target && target.bucket) {
          if (String(target.bucket) === String(bucketId)) {
            this.localInput.placements[itemId] = bucketId;
            this.localInput.confirmedIds[itemId] = true;
            this.localInput.selectedItemId = null;
            this.microFeedback = { type: 'correct', text: `Nice! ${target.label} goes right into that basket!` };
            sfx('playCorrect');
            this.renderPlayerModal();
            spawnCelebrationParticles(dropEl);
          } else {
            delete this.localInput.placements[itemId];
            this.localInput.selectedItemId = null;
            this.microFeedback = { type: 'retry', text: `Good try! Does ${target.label} belong there? Try the other basket!`, shakeId: itemId };
            sfx('playIncorrect');
            this.renderPlayerModal();
          }
          return;
        }
      }

      // In Student Homework Mode -> place cleanly (student can move/unplace until final submit; no answer spoiling!)
      this.localInput.placements[itemId] = bucketId;
      this.localInput.selectedItemId = null;
      this.microFeedback = { type: 'placed', text: 'Placed in basket! Drag the next item or tap an item to move it.' };
      sfx('playSnap');
      this.renderPlayerModal();
    },

    unplaceSortItem(id) {
      if (this.feedback?.finalized) return;
      if (this.mode === 'adventure' && this.localInput.confirmedIds && this.localInput.confirmedIds[id]) return;
      delete this.localInput.placements[id];
      this.microFeedback = null;
      this.renderPlayerModal();
    },

    // --- MATCHING: Redesigned Visual Drag-and-Drop Matching (Zero Tiny Numbers!) ---
    selectMatchLeft(idx) {
      if (this.feedback?.finalized) return;
      if (this.mode === 'adventure' && this.localInput.confirmedLefts && this.localInput.confirmedLefts[idx]) return;
      this.localInput.selectedLeft = this.localInput.selectedLeft === idx ? null : idx;
      this.renderPlayerModal();
    },

    selectMatchRight(rightVal) {
      if (this.feedback?.finalized || this.localInput.selectedLeft === null) return;
      this.handleMatchDrop(this.localInput.selectedLeft, rightVal);
    },

    unpairMatch(leftIdx) {
      if (this.feedback?.finalized) return;
      if (this.mode === 'adventure' && this.localInput.confirmedLefts && this.localInput.confirmedLefts[leftIdx]) return;
      delete this.localInput.matches[leftIdx];
      this.microFeedback = null;
      this.renderPlayerModal();
    },

    async handleMatchDrop(leftIdx, rightText, dropEl) {
      if (this.feedback?.finalized || this._dropLock || leftIdx === null || leftIdx === undefined || !rightText) return;
      const q = this._getActiveQuestion();
      if (!q || q.questionType !== 'matching') return;

      // In Adventure Mode -> live server-side single-pair check!
      if (this.mode === 'adventure' && this.session) {
        this._dropLock = true;
        try {
          const res = await fetch(`/api/primary/sessions/${encodeURIComponent(this.session.sessionId)}/check-item`, {
            method: 'POST',
            headers: getAuthHeaders(true),
            credentials: 'include',
            body: JSON.stringify({ kind: 'matching', leftIdx, rightText })
          });
          const data = await res.json();
          this._dropLock = false;
          if (res.ok && data.success) {
            if (data.correct) {
              Object.keys(this.localInput.matches).forEach(k => {
                if (this.localInput.matches[k] === rightText) delete this.localInput.matches[k];
              });
              this.localInput.matches[leftIdx] = rightText;
              this.localInput.confirmedLefts[leftIdx] = true;
              this.localInput.selectedLeft = null;
              this.microFeedback = { type: 'correct', text: data.feedback, matchedLeft: leftIdx };
              if (this.feedback && !this.feedback.finalized) this.feedback = null;
              sfx('playCorrect');
              this.renderPlayerModal();
              spawnCelebrationParticles(dropEl);
            } else {
              this.localInput.selectedLeft = null;
              this.microFeedback = { type: 'retry', text: data.feedback, hint: data.hint, shakeLeft: leftIdx };
              sfx('playIncorrect');
              this.renderPlayerModal();
            }
            return;
          }
        } catch (_e) {
          this._dropLock = false;
        }
      }

      // In Teacher Preview Mode -> validate locally!
      if (this.mode === 'preview' && Array.isArray(q.payload?.pairs) && q.payload.pairs[leftIdx]) {
        const expected = q.payload.pairs[leftIdx];
        if (String(expected.right).trim().toLowerCase() === String(rightText).trim().toLowerCase()) {
          Object.keys(this.localInput.matches).forEach(k => {
            if (this.localInput.matches[k] === rightText) delete this.localInput.matches[k];
          });
          this.localInput.matches[leftIdx] = rightText;
          this.localInput.confirmedLefts[leftIdx] = true;
          this.localInput.selectedLeft = null;
          this.microFeedback = { type: 'correct', text: `Great match! ${expected.left} connects to ${expected.right}!`, matchedLeft: leftIdx };
          sfx('playCorrect');
          this.renderPlayerModal();
          spawnCelebrationParticles(dropEl);
        } else {
          this.localInput.selectedLeft = null;
          this.microFeedback = { type: 'retry', text: `Almost! ${expected.left} does not match ${rightText}. Try another partner!`, shakeLeft: leftIdx };
          sfx('playIncorrect');
          this.renderPlayerModal();
        }
        return;
      }

      // In Student Homework Mode -> connect pair cleanly without spoiling answers!
      Object.keys(this.localInput.matches).forEach(k => {
        if (this.localInput.matches[k] === rightText) delete this.localInput.matches[k];
      });
      this.localInput.matches[leftIdx] = rightText;
      this.localInput.selectedLeft = null;
      this.microFeedback = { type: 'placed', text: 'Pair connected! Match the remaining cards or tap a pair to change it.' };
      sfx('playSnap');
      this.renderPlayerModal();
    },

    toggleHint() {
      this.hintVisible = !this.hintVisible;
      this.renderPlayerModal();
    },

    // =========================================================================
    // CHECK ANSWER / ADVANCE / COMPLETE (Adventure, Preview & Homework Modes)
    // =========================================================================
    async checkAnswer() {
      const q = this._getActiveQuestion();
      if (this.busy || !q || !this._hasAnswerReady()) return;

      // Preview Mode local evaluation
      if (this.mode === 'preview') {
        const raw = q.rawHomeworkQuestion || {};
        const ans = this._extractSubmittedAnswer();
        let isCorrect = true;
        if (q.questionType === 'mcq' || q.questionType === 'picture-reading' || q.questionType === 'puzzle') {
          const opts = q.payload?.options || [];
          const expected = raw.correctAnswer || (typeof raw.correctIndex === 'number' ? opts[raw.correctIndex] : '');
          isCorrect = String(ans).trim().toLowerCase() === String(expected).trim().toLowerCase();
        } else if (q.questionType === 'true-false') {
          isCorrect = String(ans).trim().toLowerCase() === String(raw.correctAnswer || 'True').trim().toLowerCase();
        } else if (q.questionType === 'ordering' && Array.isArray(q.payload?.correctOrder)) {
          isCorrect = Array.isArray(ans) && q.payload.correctOrder.every((v, i) => String(ans[i] || '').trim().toLowerCase() === String(v).trim().toLowerCase());
        } else if (q.questionType === 'visual-counter') {
          isCorrect = Number(ans?.count) === Number(q.payload?.targetCount);
        } else if (q.questionType === 'sorting') {
          isCorrect = (q.payload?.items || []).every(it => String(ans[it.id]) === String(it.bucket));
        } else if (q.questionType === 'matching' && Array.isArray(q.payload?.pairs)) {
          isCorrect = q.payload.pairs.every((p, i) => String(ans[i] || '').toLowerCase() === String(p.right).toLowerCase());
        } else if (q.questionType === 'number-sequence' && q.payload?.answers) {
          isCorrect = Object.entries(q.payload.answers).every(([k, v]) => String(ans[k] || '').trim() === String(v).trim());
        } else if (q.questionType === 'short-answer' && raw.correctAnswer) {
          const accepted = [raw.correctAnswer, ...(raw.acceptableAnswers || raw.acceptedAnswers || [])].map(s => String(s).trim().toLowerCase());
          isCorrect = accepted.includes(String(ans || '').trim().toLowerCase());
        }
        this.feedback = isCorrect
          ? { isCorrect: true, finalized: true, canAdvance: true, celebrationStyle: 'star-burst', encouragement: 'Preview Check: Correct! Students see this celebration!', explanation: q.explanation || 'Great work!' }
          : { isCorrect: false, finalized: false, allowRetry: true, canAdvance: false, encouragement: 'Preview Check: Wrong answer! Students get a friendly retry clue.', hint: q.hint || 'Try again carefully!' };
        sfx(isCorrect ? 'playCorrect' : 'playIncorrect');
        this.renderPlayerModal();
        if (isCorrect) spawnCelebrationParticles(document.getElementById('primary-q-feedback'));
        return;
      }

      // Homework Mode: saves current question & moves cleanly forward (or shows review on final!)
      if (this.mode === 'homework') {
        this._persistCurrentHomeworkDraft();
        if (this.hwIndex < this.hwQuestions.length - 1) {
          this.hwIndex += 1;
          this.localInput = this._initLocalInput(this.hwQuestions[this.hwIndex], this.hwAnswers[this.hwIndex]);
          this.microFeedback = null;
          this.hintVisible = false;
          this.renderPlayerModal();
        } else {
          await this.submitTeacherHomework();
        }
        return;
      }

      // Adventure Mode -> authoritative server answer check
      if (!this.session) return;
      this.busy = true;
      const submitted = this._extractSubmittedAnswer();
      try {
        const res = await fetch(`/api/primary/sessions/${encodeURIComponent(this.session.sessionId)}/answer`, {
          method: 'POST',
          headers: getAuthHeaders(true),
          credentials: 'include',
          body: JSON.stringify({ answer: submitted })
        });
        const data = await res.json();
        this.busy = false;
        if (!res.ok || !data.success) {
          alert(data.error || 'Could not check answer.');
          return;
        }
        this.session = data.session;
        this.feedback = data.feedback;
        this.microFeedback = null;
        this.renderPlayerModal();
        if (data.feedback && data.feedback.isCorrect) {
          sfx('playCorrect');
          setTimeout(() => sfx('playStar'), 180);
          spawnCelebrationParticles(document.getElementById('primary-q-feedback'));
        } else if (data.feedback && !data.feedback.isCorrect) {
          sfx('playIncorrect');
        }
      } catch (e) {
        this.busy = false;
        console.error('[PrimaryPlayer] checkAnswer error:', e);
      }
    },

    hwGoTo(idx) {
      if (this.mode !== 'homework' && this.mode !== 'preview') return;
      this._persistCurrentHomeworkDraft();
      this.hwIndex = Math.max(0, Math.min(this.hwQuestions.length - 1, Number(idx)));
      this.localInput = this._initLocalInput(this.hwQuestions[this.hwIndex], this.hwAnswers[this.hwIndex]);
      this.feedback = null;
      this.microFeedback = null;
      this.hintVisible = false;
      this.renderPlayerModal();
    },

    async submitTeacherHomework() {
      if (this.busy || this.mode !== 'homework' || !this.hwMeta) return;
      this._persistCurrentHomeworkDraft();
      // Ensure every question has an answer before submitting!
      const missingIdx = this.hwQuestions.findIndex((q, i) => {
        const prev = this.localInput;
        const prevIdx = this.hwIndex;
        this.hwIndex = i;
        this.localInput = this._initLocalInput(q, this.hwAnswers[i]);
        const ready = this._hasAnswerReady();
        this.hwIndex = prevIdx;
        this.localInput = prev;
        return !ready;
      });
      if (missingIdx >= 0) {
        this.microFeedback = { type: 'retry', text: `Please finish Task ${missingIdx + 1} before handing in your homework!` };
        this.hwGoTo(missingIdx);
        return;
      }

      this.busy = true;
      const answers = this._buildAllHomeworkAnswersPayload();
      const timeSpentSeconds = Math.max(1, Math.round((Date.now() - (this.hwStartedAtMs || Date.now())) / 1000));
      try {
        const res = await fetch('/api/assignments/submit', {
          method: 'POST',
          headers: getAuthHeaders(true),
          credentials: 'include',
          body: JSON.stringify({
            assignmentId: this.hwMeta.assignmentId,
            answers,
            timeSpentSeconds
          })
        });
        const data = await res.json();
        this.busy = false;
        if (!res.ok || !data.success) {
          this.microFeedback = { type: 'retry', text: data.error || 'Could not submit homework right now.' };
          this.renderPlayerModal();
          return;
        }
        this.hwSubmitResult = data;
        this.renderPlayerModal();
        sfx('playComplete');
        spawnCelebrationParticles(document.getElementById('myro-primary-player-modal'));
        refreshHostPortalAfterCompletion();
        if (this.hwCallbacks && typeof this.hwCallbacks.onSubmitted === 'function') {
          this.hwCallbacks.onSubmitted(data);
        }
      } catch (e) {
        this.busy = false;
        console.error('[PrimaryPlayer] submitTeacherHomework error:', e);
      }
    },

    async nextQuestion() {
      if (this.mode === 'preview') {
        if (this.hwIndex >= this.hwQuestions.length - 1) {
          this.hwSubmitResult = { previewDone: true, totalQuestions: this.hwQuestions.length };
          this.renderPlayerModal();
          return;
        }
        this.hwGoTo(this.hwIndex + 1);
        return;
      }

      if (this.busy || !this.session) return;
      if (!this.feedback || !this.feedback.canAdvance) return;

      if (this.session.currentIndex >= this.session.totalQuestions - 1) {
        await this.completeSession();
        return;
      }

      this.busy = true;
      try {
        const res = await fetch(`/api/primary/sessions/${encodeURIComponent(this.session.sessionId)}/next`, {
          method: 'POST',
          headers: getAuthHeaders(true),
          credentials: 'include',
          body: JSON.stringify({})
        });
        const data = await res.json();
        this.busy = false;
        if (!res.ok || !data.success) {
          alert(data.error || 'Please answer this question first!');
          return;
        }
        if (data.readyToComplete) {
          await this.completeSession();
          return;
        }
        this.session = data.session;
        this.feedback = this.session.currentAnswerState || null;
        this.microFeedback = null;
        this.hintVisible = false;
        this.localInput = this._initLocalInput(this.session.currentQuestion, this.session.currentDraftState);
        this.renderPlayerModal();
      } catch (e) {
        this.busy = false;
        console.error('[PrimaryPlayer] nextQuestion error:', e);
      }
    },

    async completeSession() {
      if (this.busy || !this.session) return;
      this.busy = true;
      const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (_e) { return 'Africa/Nairobi'; } })();
      try {
        const res = await fetch(`/api/primary/sessions/${encodeURIComponent(this.session.sessionId)}/complete`, {
          method: 'POST',
          headers: getAuthHeaders(true),
          credentials: 'include',
          body: JSON.stringify({ timeZone: tz })
        });
        const data = await res.json();
        this.busy = false;
        if (data.cooldown && data.cooldown.serverNowMs) syncServerClock(data.cooldown.serverNowMs);
        if (!res.ok || !data.success) {
          if (res.status === 409 && data.code === 'COOLDOWN_ACTIVE') {
            this.cooldownData = data;
            this.renderPlayerModal();
            return;
          }
          alert(data.error || 'Could not finish activity.');
          return;
        }
        this.completionData = data;
        this.session = data.session || this.session;

        try {
          if (typeof global.syncPrimaryCompletionState === 'function') global.syncPrimaryCompletionState(data);
          if (global.AppState) {
            if (typeof data.starsEarned === 'number') global.AppState.starsEarned = data.starsEarned;
            if (typeof data.starsAvailable === 'number') global.AppState.starsAvailable = data.starsAvailable;
            if (data.starsBreakdown) global.AppState.starsBreakdown = data.starsBreakdown;
            if (typeof data.totalXp === 'number') {
              global.AppState.totalXp = data.totalXp;
              if (global.AppState.student) global.AppState.student.xp = data.totalXp;
              if (global.AppState.profile) global.AppState.profile.totalXp = data.totalXp;
            }
            if (Array.isArray(data.badges)) {
              global.AppState.badges = data.badges;
              if (typeof global.applyAuthoritativeBadges === 'function') global.applyAuthoritativeBadges(data.badges, data.badgeSummary || null);
            }
          }
        } catch (_e) {}

        this.renderPlayerModal();
        if (data.newlyCompleted !== false) {
          sfx('playComplete');
          if (Number(data.totalXpAwardedThisRun || data.xpAwarded || 0) >= 25) {
            setTimeout(() => sfx('playLevelUp'), 360);
          }
        }
        spawnCelebrationParticles(document.getElementById('myro-primary-player-modal'));
        refreshHostPortalAfterCompletion();

        if (Array.isArray(data.newlyUnlockedBadges) && data.newlyUnlockedBadges.length > 0) {
          setTimeout(() => BadgeCelebration.show(data.newlyUnlockedBadges), 560);
        }
      } catch (e) {
        this.busy = false;
        console.error('[PrimaryPlayer] completeSession error:', e);
      }
    },

    // =========================================================================
    // QUESTION INTERACTIVE BODY RENDERER (ALL INTERACTIVE TYPES!)
    // =========================================================================
    renderQuestionBody(q, gradeNum) {
      const t = q.questionType;
      const p = q.payload || {};
      const locked = Boolean(this.feedback && this.feedback.finalized);

      // 1. DRAG-AND-DROP + TAP VISUAL COUNTER (Collect mangoes/bananas/apples into woven basket!)
      if (t === 'visual-counter') {
        const total = Number(p.totalAvailable || 9);
        const col = this.localInput.collected || [];
        const onTree = [];
        for (let i = 0; i < total; i++) {
          if (!col.includes(i)) onTree.push(i);
        }
        return `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/30 border-2 border-emerald-200 dark:border-emerald-800 space-y-3">
              <div class="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">Drag or Tap Items to Pick Them</div>
              <div class="flex flex-wrap gap-2.5 min-h-[126px] items-center justify-center">
                ${onTree.map(idx => `
                  <button type="button" ${locked ? 'disabled' : ''} data-p-counter-pick="${idx}"
                    data-drag-kind="counter" data-drag-value="${idx}"
                    onpointerdown="MyroPrimaryPlayer._startDrag(event, this)"
                    ontouchstart="MyroPrimaryPlayer._startDrag(event, this)"
                    onclick="MyroPrimaryPlayer.toggleCounterPick(${idx})"
                    aria-label="Pick ${esc(p.itemLabel || 'item')} ${idx + 1}"
                    class="myro-draggable p-2.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-emerald-200 hover:border-teal-500 hover:scale-110 active:scale-95 transition shadow-xs">
                    ${getIllustration(p.itemKind || 'mango', 52)}
                  </button>
                `).join('') || '<span class="text-xs font-bold text-surface-400">All items are in the basket!</span>'}
              </div>
            </div>
            <div data-drop-type="counter-basket" data-drop-value="basket"
              class="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-800 space-y-3 transition">
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  ${getIllustration('basket-woven', 30)}
                  <span>Market Basket</span>
                </span>
                <span id="primary-counter-badge" class="px-3.5 py-1 rounded-full bg-amber-500 text-white text-xs font-black shadow-2xs">Count: ${col.length}</span>
              </div>
              <div class="flex flex-wrap gap-2 min-h-[126px] items-center justify-center p-3 rounded-xl bg-white/85 dark:bg-surface-900/60 border-2 border-dashed border-amber-300">
                ${col.map(idx => `
                  <button type="button" ${locked ? 'disabled' : ''} data-p-counter-basket="${idx}" onclick="MyroPrimaryPlayer.toggleCounterPick(${idx})"
                    aria-label="Put back ${esc(p.itemLabel || 'item')}"
                    class="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-300 hover:scale-105 transition myro-star-pop">
                    ${getIllustration(p.itemKind || 'mango', 44)}
                  </button>
                `).join('') || '<span class="text-xs font-bold text-amber-800/75 text-center">Drop or tap items here to count them!</span>'}
              </div>
            </div>
          </div>
        `;
      }

      // 2. PHASE 1 — TRUE DRAG-AND-DROP ILLUSTRATED SORTING BASKETS!
      if (t === 'sorting') {
        const items = p.items || [];
        const buckets = p.buckets || [];
        const placements = this.localInput.placements || {};
        const confirmedIds = this.localInput.confirmedIds || {};
        const unplaced = items.filter(it => !placements[it.id]);
        const shakeId = this.microFeedback?.shakeId || null;

        return `
          <div class="space-y-3 sm:space-y-4" data-drag-sorting-activity="1">
            <!-- LARGE ILLUSTRATED DROP BASKETS ON TOP (Side-by-side on mobile so baskets + cards are BOTH visible to drag!) -->
            <div class="grid grid-cols-2 sm:grid-cols-${Math.min(3, Math.max(2, buckets.length))} gap-2.5 sm:gap-4">
              ${buckets.map((b, bIdx) => {
                const here = items.filter(it => placements[it.id] === b.id);
                const basketVisual = resolveVisualKind(b.visualKind, b.label, bIdx === 0 ? 'basket-heavy' : 'basket-light');
                const readyGlow = this.localInput.selectedItemId ? 'border-teal-500 bg-teal-50/60 cursor-pointer ring-2 ring-teal-200' : 'border-amber-300 dark:border-amber-700 bg-gradient-to-b from-amber-50/70 to-white dark:from-amber-950/30 dark:to-surface-900';
                return `
                  <div data-p-sort-bucket="${esc(b.id)}" data-drop-type="sort-bucket" data-drop-value="${esc(b.id)}"
                    tabindex="0" role="region" aria-label="Drop basket: ${esc(b.label)}"
                    onclick="MyroPrimaryPlayer.placeSortItem('${esc(b.id)}')"
                    onkeydown="if(event.key==='Enter'||event.key===' '){ event.preventDefault(); MyroPrimaryPlayer.placeSortItem('${esc(b.id)}'); }"
                    class="p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl border-2 border-dashed ${readyGlow} min-h-[108px] sm:min-h-[164px] flex flex-col justify-between gap-2 sm:gap-3 transition shadow-xs">
                    <div class="flex items-center gap-2 sm:gap-3 pb-1.5 sm:pb-2 border-b border-amber-200/70 dark:border-surface-800">
                      <div class="p-1 sm:p-1.5 rounded-xl sm:rounded-2xl bg-white dark:bg-surface-950 border border-amber-200 shadow-2xs flex-shrink-0">
                        ${getIllustration(basketVisual, 36)}
                      </div>
                      <div class="min-w-0">
                        <div class="text-xs sm:text-base font-black text-surface-900 dark:text-white leading-tight">${esc(b.label)}</div>
                        ${b.subtitle ? `<div class="hidden sm:block text-[11px] font-bold text-surface-500">${esc(b.subtitle)}</div>` : ''}
                      </div>
                    </div>
                    <div class="flex flex-wrap gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[68px] items-center justify-center">
                      ${here.map(it => {
                        const itVis = resolveVisualKind(it.visualKind, it.label, 'star');
                        const isConf = Boolean(confirmedIds[it.id]);
                        return `
                          <button type="button" ${(locked || isConf) ? 'disabled' : ''} data-placed-sort-item="${esc(it.id)}"
                            onclick="event.stopPropagation(); MyroPrimaryPlayer.unplaceSortItem('${esc(it.id)}')"
                            class="px-3 py-2 rounded-2xl ${isConf ? 'bg-emerald-100 border-2 border-emerald-400 text-emerald-950' : 'bg-teal-100 border-2 border-teal-400 text-teal-950 hover:bg-rose-50'} text-xs font-black flex items-center gap-2 shadow-2xs myro-star-pop">
                            ${getIllustration(itVis, 32)}
                            <span>${esc(it.label)}</span>
                            <span aria-hidden="true">${isConf ? '✓' : '×'}</span>
                          </button>
                        `;
                      }).join('') || `<span class="text-xs font-bold text-surface-400 text-center">${this.localInput.selectedItemId ? 'Tap here to drop into ' + esc(b.label) : 'Drag & drop objects here'}</span>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- DRAGGABLE ILLUSTRATED OBJECT TRAY BELOW -->
            <div class="p-4 rounded-3xl bg-surface-50/90 dark:bg-surface-950 border-2 border-surface-200 dark:border-surface-800 space-y-3">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="text-xs font-black uppercase tracking-wider text-teal-800 dark:text-teal-300">
                  ✋ Drag each illustrated object into the right basket (or tap it, then tap a basket)
                </span>
                <span class="text-[11px] font-extrabold text-surface-500">${Object.keys(placements).length}/${items.length} sorted</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-${Math.min(4, Math.max(2, unplaced.length || 2))} gap-3 min-h-[96px]">
                ${unplaced.map(it => {
                  const sel = this.localInput.selectedItemId === it.id;
                  const itVis = resolveVisualKind(it.visualKind, it.label, 'star');
                  const shakeCls = shakeId === it.id ? 'myro-gentle-shake border-amber-500 bg-amber-50' : '';
                  return `
                    <button type="button" ${locked ? 'disabled' : ''}
                      data-p-sort-item="${esc(it.id)}"
                      data-drag-kind="sorting"
                      data-drag-value="${esc(it.id)}"
                      aria-grabbed="${sel ? 'true' : 'false'}"
                      onpointerdown="MyroPrimaryPlayer._startDrag(event, this)"
                      ontouchstart="MyroPrimaryPlayer._startDrag(event, this)"
                      onclick="MyroPrimaryPlayer.selectSortItem('${esc(it.id)}')"
                      onkeydown="if(event.key==='Enter'||event.key===' '){ event.preventDefault(); MyroPrimaryPlayer.selectSortItem('${esc(it.id)}'); }"
                      class="myro-draggable p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 text-center shadow-xs transition ${shakeCls || (sel ? 'bg-teal-50 border-teal-600 ring-4 ring-teal-300 scale-[1.03]' : 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-700 hover:border-teal-400 hover:-translate-y-0.5')}">
                      <div class="p-1.5 rounded-xl bg-amber-50/70 dark:bg-surface-800">${getIllustration(itVis, 52)}</div>
                      <span class="text-xs sm:text-sm font-black text-surface-900 dark:text-white leading-tight">${esc(it.label)}</span>
                      <span class="text-[10px] font-bold text-teal-700 dark:text-teal-300">${sel ? 'Selected — tap a basket!' : '⠿ Drag me'}</span>
                    </button>
                  `;
                }).join('') || `
                  <div class="col-span-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 font-black text-sm myro-star-pop">
                    <span>★</span><span>Every object is sorted! Tap Check My Answer below!</span>
                  </div>
                `}
              </div>
            </div>
          </div>
        `;
      }

      // 3. PHASE 2 — REDESIGNED VISUAL DRAG-AND-DROP MATCHING (ZERO CONFUSING TINY NUMBERS!)
      if (t === 'matching') {
        const lefts = p.leftItems || [];
        const rightVisuals = Array.isArray(p.rightVisualItems) && p.rightVisualItems.length
          ? p.rightVisualItems
          : (p.rightItems || []).map(txt => ({ text: txt, visualKind: null }));
        const matches = this.localInput.matches || {};
        const confirmedLefts = this.localInput.confirmedLefts || {};
        const pairThemes = [
          { border: 'border-emerald-400 bg-emerald-50/80', badge: 'bg-emerald-600 text-white' },
          { border: 'border-sky-400 bg-sky-50/80', badge: 'bg-sky-600 text-white' },
          { border: 'border-purple-400 bg-purple-50/80', badge: 'bg-purple-600 text-white' },
          { border: 'border-amber-400 bg-amber-50/80', badge: 'bg-amber-600 text-white' }
        ];
        const shakeLeft = this.microFeedback?.shakeLeft;
        const justMatched = this.microFeedback?.matchedLeft;

        return `
          <div class="space-y-3" data-visual-matching-activity="1">
            <div class="flex items-center justify-between gap-2 flex-wrap px-1">
              <span class="text-xs font-black uppercase tracking-wider text-teal-800 dark:text-teal-300">
                ✋ Drag each illustrated card on the left onto its matching partner on the right
              </span>
              <span class="text-[11px] font-extrabold text-surface-500">${Object.keys(matches).length}/${lefts.length} matched</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- LEFT COLUMN: Draggable Illustrated Objects -->
              <div class="space-y-3">
                ${lefts.map(item => {
                  const isSel = this.localInput.selectedLeft === item.idx;
                  const matchedRight = matches[item.idx];
                  const isConf = Boolean(confirmedLefts[item.idx]);
                  const theme = pairThemes[item.idx % pairThemes.length];
                  const leftVis = resolveVisualKind(item.visualKind, item.text, 'star');
                  const animCls = shakeLeft === item.idx ? 'myro-gentle-shake border-amber-500 bg-amber-50' : (justMatched === item.idx ? 'myro-pair-glow' : '');
                  return `
                    <button type="button" ${(locked || isConf) ? 'disabled' : ''}
                      data-p-match-left="${item.idx}"
                      data-drag-kind="matching"
                      data-drag-value="${item.idx}"
                      aria-grabbed="${isSel ? 'true' : 'false'}"
                      onpointerdown="MyroPrimaryPlayer._startDrag(event, this)"
                      ontouchstart="MyroPrimaryPlayer._startDrag(event, this)"
                      onclick="MyroPrimaryPlayer.selectMatchLeft(${item.idx})"
                      onkeydown="if(event.key==='Enter'||event.key===' '){ event.preventDefault(); MyroPrimaryPlayer.selectMatchLeft(${item.idx}); }"
                      class="myro-draggable w-full text-left p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition shadow-xs ${animCls} ${
                        matchedRight
                          ? theme.border
                          : (isSel ? 'border-teal-600 bg-teal-50 ring-4 ring-teal-300 scale-[1.02]' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400')
                      }">
                      <div class="flex items-center gap-3 min-w-0">
                        <div class="p-2 rounded-xl bg-white dark:bg-surface-950 border border-surface-200 shadow-2xs flex-shrink-0">
                          ${getIllustration(leftVis, 48)}
                        </div>
                        <div class="min-w-0">
                          <div class="text-sm sm:text-base font-black text-surface-900 dark:text-white leading-snug">${esc(item.text)}</div>
                          <div class="text-[11px] font-bold ${matchedRight ? 'text-emerald-700' : 'text-teal-700'}">
                            ${matchedRight ? `✓ Connected to ${esc(matchedRight)}` : (isSel ? 'Now tap its partner →' : '⠿ Drag to partner →')}
                          </div>
                        </div>
                      </div>
                      ${matchedRight ? `<span class="px-2.5 py-1 rounded-xl ${theme.badge} text-xs font-black flex-shrink-0">✓</span>` : `<span class="text-teal-500 text-lg font-black flex-shrink-0" aria-hidden="true">→</span>`}
                    </button>
                  `;
                }).join('')}
              </div>

              <!-- RIGHT COLUMN: Illustrated Visual Partner Drop Zones -->
              <div class="space-y-3">
                ${rightVisuals.map((rObj, rIdx) => {
                  const linkedLeftKey = Object.keys(matches).find(k => matches[k] === rObj.text);
                  const linkedLeftIdx = linkedLeftKey !== undefined ? Number(linkedLeftKey) : null;
                  const linkedLeftItem = linkedLeftIdx !== null ? lefts.find(l => l.idx === linkedLeftIdx) : null;
                  const isConf = linkedLeftIdx !== null && Boolean(confirmedLefts[linkedLeftIdx]);
                  const theme = linkedLeftIdx !== null ? pairThemes[linkedLeftIdx % pairThemes.length] : null;
                  const rightVis = resolveVisualKind(rObj.visualKind, rObj.text, 'circle');
                  const leftThumbVis = linkedLeftItem ? resolveVisualKind(linkedLeftItem.visualKind, linkedLeftItem.text, 'star') : null;
                  const glowCls = justMatched !== undefined && linkedLeftIdx === justMatched ? 'myro-pair-glow' : '';
                  return `
                    <div data-p-match-right="${rIdx}" data-drop-type="match-right" data-drop-value="${esc(rObj.text)}"
                      tabindex="0" role="button" aria-label="Match partner: ${esc(rObj.text)}"
                      onclick="MyroPrimaryPlayer.selectMatchRight('${esc(rObj.text)}')"
                      onkeydown="if(event.key==='Enter'||event.key===' '){ event.preventDefault(); MyroPrimaryPlayer.selectMatchRight('${esc(rObj.text)}'); }"
                      class="w-full text-left p-3.5 rounded-2xl border-2 border-dashed flex items-center justify-between gap-3 transition cursor-pointer ${glowCls} ${
                        linkedLeftItem
                          ? `${theme.border} border-solid`
                          : (this.localInput.selectedLeft !== null ? 'border-teal-500 bg-teal-50/55 hover:bg-teal-100/75 ring-2 ring-teal-200' : 'border-surface-300 dark:border-surface-700 bg-surface-50/70 dark:bg-surface-900 hover:border-teal-400')
                      }">
                      <div class="flex items-center gap-3 min-w-0">
                        <div class="p-2 rounded-xl bg-white dark:bg-surface-950 border border-surface-200 shadow-2xs flex-shrink-0">
                          ${getIllustration(rightVis, 48)}
                        </div>
                        <div class="min-w-0">
                          <div class="text-sm sm:text-base font-black text-surface-900 dark:text-white leading-snug">${esc(rObj.text)}</div>
                          ${linkedLeftItem
                            ? `<div class="flex items-center gap-1.5 mt-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                                 ${getIllustration(leftThumbVis, 22)}
                                 <span>✓ ${esc(linkedLeftItem.text)}</span>
                               </div>`
                            : `<div class="text-[11px] font-bold text-surface-400">Drop matching picture here</div>`}
                        </div>
                      </div>
                      ${linkedLeftItem && !locked && !isConf
                        ? `<button type="button" onclick="event.stopPropagation(); MyroPrimaryPlayer.unpairMatch(${linkedLeftIdx})" class="px-2 py-1 rounded-lg bg-white border border-surface-300 text-xs font-black text-surface-600 hover:bg-rose-50">×</button>`
                        : (linkedLeftItem ? `<span class="px-2.5 py-1 rounded-xl ${theme.badge} text-xs font-black flex-shrink-0">Matched ★</span>` : '')}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `;
      }

      // 4. DRAG-TILE NUMBER SEQUENCES
      if (t === 'number-sequence') {
        const seq = p.sequence || [];
        const choices = p.choices || [];
        return `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-center gap-2.5 p-5 rounded-3xl bg-gradient-to-r from-sky-50 via-white to-teal-50 dark:from-sky-950/30 dark:to-teal-950/30 border-2 border-sky-200 dark:border-sky-800">
              ${seq.map((val, idx) => {
                if (val !== null) {
                  return `<div class="w-16 h-16 rounded-2xl bg-white dark:bg-surface-900 border-2 border-sky-300 flex items-center justify-center text-xl font-black text-surface-900 dark:text-white shadow-xs">${esc(val)}</div>`;
                }
                const filled = this.localInput.filled[idx];
                const isActive = this.localInput.activeBlank === idx;
                return `
                  <button type="button" ${locked ? 'disabled' : ''}
                    data-p-seq-blank="${idx}" data-drop-type="seq-blank" data-drop-value="${idx}"
                    onclick="MyroPrimaryPlayer.selectSeqBlank(${idx})"
                    class="w-16 h-16 rounded-2xl border-2 border-dashed flex items-center justify-center text-xl font-black transition ${isActive ? 'border-teal-600 bg-teal-50 ring-4 ring-teal-300 text-teal-800' : (filled ? 'border-emerald-400 bg-emerald-50 text-emerald-900 myro-star-pop' : 'border-amber-400 bg-amber-50/75 text-amber-700')}">
                    ${filled ? esc(filled) : '?'}
                  </button>
                `;
              }).join('')}
            </div>
            <div class="text-center text-xs font-extrabold text-teal-800 dark:text-teal-300">✋ Drag a number tile into the ? box (or tap a tile below)</div>
            <div class="flex flex-wrap items-center justify-center gap-3">
              ${choices.map(ch => `
                <button type="button" ${locked ? 'disabled' : ''}
                  data-p-seq-choice="${esc(ch)}" data-drag-kind="seq" data-drag-value="${esc(ch)}"
                  onpointerdown="MyroPrimaryPlayer._startDrag(event, this)"
                  ontouchstart="MyroPrimaryPlayer._startDrag(event, this)"
                  onclick="MyroPrimaryPlayer.pickSeqChoice('${esc(ch)}')"
                  class="myro-draggable min-w-[64px] min-h-[54px] px-4 py-2 rounded-2xl bg-white dark:bg-surface-900 border-2 border-teal-300 hover:bg-teal-600 hover:text-white text-xl font-black text-teal-900 dark:text-teal-200 shadow-xs transition">
                  ${esc(ch)}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      // 5. DRAG-TILE WORD BUILDER
      if (t === 'word-builder') {
        const tiles = p.tiles || [];
        const used = this.localInput.usedIndices || [];
        return `
          <div class="space-y-4">
            <div data-drop-type="word-drop" data-drop-value="slots"
              class="p-5 rounded-3xl bg-purple-50/75 dark:bg-purple-950/30 border-2 border-dashed border-purple-300 dark:border-purple-800 space-y-3 text-center transition">
              <div class="text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">Your Word (${p.wordLength || tiles.length} letters) — Drop or Tap Letters Here</div>
              <div class="flex flex-wrap items-center justify-center gap-2 min-h-[60px]">
                ${used.map((tIdx, pos) => `
                  <button type="button" ${locked ? 'disabled' : ''} onclick="MyroPrimaryPlayer.removeWordSlot(${pos})"
                    class="min-w-[52px] min-h-[52px] px-4 py-2.5 rounded-2xl bg-purple-600 text-white text-xl font-black shadow-sm hover:bg-rose-500 transition myro-star-pop">${esc(tiles[tIdx])}</button>
                `).join('') || '<span class="text-sm font-bold text-purple-500">Drag or tap letter tiles below to spell the word!</span>'}
              </div>
              ${used.length > 0 && !locked ? `<button type="button" onclick="MyroPrimaryPlayer.clearWordBuilder()" class="text-xs font-extrabold text-purple-700 hover:underline">Clear letters</button>` : ''}
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2.5">
              ${tiles.map((ch, idx) => {
                const isUsed = used.includes(idx);
                return `
                  <button type="button" ${(locked || isUsed) ? 'disabled' : ''}
                    data-p-word-tile="${idx}" data-drag-kind="word" data-drag-value="${idx}"
                    onpointerdown="MyroPrimaryPlayer._startDrag(event, this)"
                    ontouchstart="MyroPrimaryPlayer._startDrag(event, this)"
                    onclick="MyroPrimaryPlayer.tapWordTile(${idx})"
                    class="myro-draggable min-w-[56px] min-h-[56px] px-4 py-2 rounded-2xl border-2 text-xl font-black transition ${isUsed ? 'bg-surface-100 border-surface-200 text-surface-300' : 'bg-white dark:bg-surface-900 border-purple-300 text-purple-900 dark:text-purple-200 hover:bg-purple-600 hover:text-white shadow-xs'}">
                    ${esc(ch)}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      // 6. PICTURE-SELECT (Handcrafted SVG Illustration Cards!)
      if (t === 'picture-select') {
        const choices = p.choices || [];
        return `
          <div class="grid grid-cols-1 sm:grid-cols-${Math.min(3, choices.length)} gap-3.5" data-picture-select-activity="1">
            ${choices.map(ch => {
              const sel = this.localInput.selected === ch.id;
              const isCorr = locked && this.feedback?.correctAnswer && String(this.feedback.correctAnswer).toLowerCase() === String(ch.id).toLowerCase();
              const cls = isCorr
                ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-300'
                : (sel ? 'border-teal-600 bg-teal-50 ring-4 ring-teal-300 scale-[1.02]' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400');
              const cnt = Number(ch.visualCount || 1);
              return `
                <button type="button" ${locked ? 'disabled' : ''} data-p-choice="${esc(ch.id)}" onclick="MyroPrimaryPlayer.selectOption('${esc(ch.id)}')"
                  class="p-4 rounded-2xl border-2 ${cls} flex flex-col items-center justify-center gap-3 min-h-[150px] transition shadow-xs">
                  <div class="flex flex-wrap items-center justify-center gap-1.5">
                    ${Array.from({ length: Math.min(6, cnt) }, () => getIllustration(ch.visualKind || 'star', cnt > 2 ? 40 : 64)).join('')}
                  </div>
                  <span class="text-sm sm:text-base font-black text-surface-900 dark:text-white">${esc(ch.label)}</span>
                </button>
              `;
            }).join('')}
          </div>
        `;
      }

      // 6b. TRUE OR FALSE (Clear Visual Choices with ✓ True & ✕ False Cards!)
      if (t === 'true-false') {
        const isKis = String(q.subjectKey || '').includes('kiswahili');
        const opts = [
          { val: 'True', label: isKis ? 'Kweli (True)' : 'True', sub: isKis ? 'Ndiyo, ni sahihi' : 'Yes, that is right', icon: '✓', activeCls: 'border-emerald-600 bg-emerald-50 ring-4 ring-emerald-300 text-emerald-950', iconBg: 'bg-emerald-500 text-white' },
          { val: 'False', label: isKis ? 'Si Kweli (False)' : 'False', sub: isKis ? 'Hapana, si sahihi' : 'No, not right', icon: '✕', activeCls: 'border-rose-500 bg-rose-50 ring-4 ring-rose-200 text-rose-950', iconBg: 'bg-rose-500 text-white' }
        ];
        return `
          <div class="space-y-3" data-true-false-activity="1">
            ${p.statement ? `<div class="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border-2 border-sky-200 dark:border-sky-800 text-center text-sm sm:text-base font-black text-sky-950 dark:text-sky-100">“${esc(p.statement)}”</div>` : ''}
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              ${opts.map(o => {
                const sel = String(this.localInput.selected || '').toLowerCase() === o.val.toLowerCase();
                const isCorr = locked && this.feedback?.correctAnswer && String(this.feedback.correctAnswer).toLowerCase() === o.val.toLowerCase();
                const cls = isCorr
                  ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-300 text-emerald-950'
                  : (sel ? o.activeCls : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400 text-surface-900 dark:text-white');
                return `
                  <button type="button" ${locked ? 'disabled' : ''} data-p-tf="${o.val}" onclick="MyroPrimaryPlayer.selectOption('${o.val}')"
                    class="p-5 rounded-2xl border-2 ${cls} flex items-center justify-center gap-3.5 min-h-[82px] transition shadow-xs hover:scale-[1.01]">
                    <span class="w-11 h-11 rounded-2xl ${o.iconBg} text-xl font-black flex items-center justify-center shadow-xs flex-shrink-0" aria-hidden="true">${o.icon}</span>
                    <div class="text-left">
                      <div class="${gradeNum <= 2 ? 'text-lg font-black' : 'text-base font-black'}">${esc(o.label)}</div>
                      <div class="text-xs font-bold opacity-75">${esc(o.sub)}</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      // 7. ORDERING (Drag-and-Drop Reorder + Accessible Up/Down Arrows!)
      if (t === 'ordering') {
        const items = this.localInput.order || [];
        return `
          <div class="space-y-2.5" data-ordering-activity="1">
            <div class="text-xs font-extrabold text-teal-800 dark:text-teal-300">✋ Drag items into the right order (or use the ↑ / ↓ arrows):</div>
            ${items.map((txt, pos) => `
              <div data-p-order-pos="${pos}" data-drop-type="order-slot" data-drop-value="${pos}"
                data-drag-kind="ordering" data-drag-value="${pos}"
                onpointerdown="${locked ? '' : 'MyroPrimaryPlayer._startDrag(event, this)'}"
                ontouchstart="${locked ? '' : 'MyroPrimaryPlayer._startDrag(event, this)'}"
                class="myro-draggable p-3.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-surface-200 dark:border-surface-700 hover:border-teal-400 flex items-center justify-between gap-3 shadow-2xs myro-snap-in">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-xl bg-teal-600 text-white text-xs font-black flex items-center justify-center flex-shrink-0">${pos + 1}</span>
                  <span class="${gradeNum <= 2 ? 'text-base font-black' : 'text-sm font-bold'} text-surface-900 dark:text-white">${esc(txt)}</span>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0" onpointerdown="event.stopPropagation()" ontouchstart="event.stopPropagation()">
                  <button type="button" ${(locked || pos === 0) ? 'disabled' : ''} data-p-order-up="${pos}" onclick="MyroPrimaryPlayer.moveOrderItem(${pos}, -1)" aria-label="Move item up" class="px-2.5 py-1.5 rounded-lg bg-surface-100 hover:bg-teal-100 disabled:opacity-35 text-xs font-black">↑</button>
                  <button type="button" ${(locked || pos === items.length - 1) ? 'disabled' : ''} data-p-order-down="${pos}" onclick="MyroPrimaryPlayer.moveOrderItem(${pos}, 1)" aria-label="Move item down" class="px-2.5 py-1.5 rounded-lg bg-surface-100 hover:bg-teal-100 disabled:opacity-35 text-xs font-black">↓</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }

      // 8. MULTI-SELECT (For Upper Primary Grade 4–5 Teacher Homework)
      if (t === 'multi-select') {
        const opts = p.options || [];
        const list = this.localInput.selectedList || [];
        return `
          <div class="space-y-2.5">
            <div class="text-xs font-extrabold text-teal-800">Select ALL correct options:</div>
            <div class="grid grid-cols-1 gap-2.5">
              ${opts.map((opt, idx) => {
                const sel = list.includes(idx);
                return `
                  <button type="button" onclick="MyroPrimaryPlayer.toggleMultiSelect(${idx})"
                    class="w-full p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition ${sel ? 'border-teal-600 bg-teal-50 text-teal-950' : 'border-surface-200 bg-white hover:border-teal-400'}">
                    <span class="w-7 h-7 rounded-lg border-2 ${sel ? 'bg-teal-600 border-teal-600 text-white' : 'border-surface-300 bg-white'} flex items-center justify-center text-xs font-black">${sel ? '✓' : ''}</span>
                    <span class="text-sm font-extrabold">${esc(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      // 9. WRITTEN RESPONSE (Grade 3–5 Teacher-Marked Homework)
      if (t === 'written') {
        return `
          <div class="space-y-2">
            <textarea id="primary-short-answer-input" rows="4" oninput="MyroPrimaryPlayer.setShortAnswer(this.value)"
              placeholder="Write your clear answer here in complete sentences..."
              class="w-full p-4 rounded-2xl border-2 border-teal-300 bg-white dark:bg-surface-950 text-sm sm:text-base font-semibold text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500">${esc(this.localInput.text || '')}</textarea>
            <div class="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">Your teacher will read and mark this written answer with helpful feedback!</div>
          </div>
        `;
      }

      // 10. SHORT ANSWER / NUMERICAL / FILL-IN-THE-BLANK
      if (t === 'short-answer') {
        return `
          <div class="space-y-2.5">
            <input id="primary-short-answer-input" type="text" ${locked ? 'disabled' : ''} value="${esc(this.localInput.text || '')}"
              oninput="MyroPrimaryPlayer.setShortAnswer(this.value)"
              onkeydown="if(event.key==='Enter'){ event.preventDefault(); MyroPrimaryPlayer.checkAnswer(); }"
              placeholder="${esc(p.placeholder || 'Type your answer here...')}"
              class="w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 border-teal-300 dark:border-teal-700 bg-white dark:bg-surface-950 text-base sm:text-lg font-extrabold text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
        `;
      }

      // 11. MCQ (Large Tactile Child-Friendly Buttons)
      const opts = p.options || [];
      return `
        <div class="grid grid-cols-1 ${opts.length <= 3 && opts.every(o => String(o).length <= 14) ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3">
          ${opts.map((opt, idx) => {
            const sel = this.localInput.selected === opt;
            const isCorr = locked && this.feedback?.correctAnswer && String(this.feedback.correctAnswer).trim().toLowerCase() === String(opt).trim().toLowerCase();
            const isWrongSel = locked && sel && !isCorr;
            const cls = isCorr
              ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-300'
              : (isWrongSel
                ? 'border-amber-400 bg-amber-50 text-amber-950'
                : (sel ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/60 ring-2 ring-teal-300 text-teal-950 dark:text-teal-100' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400 text-surface-900 dark:text-white'));
            return `
              <button type="button" ${locked ? 'disabled' : ''} data-p-mcq-opt="${idx}" data-p-mcq-val="${esc(opt)}" onclick="MyroPrimaryPlayer.selectOption('${esc(opt)}')"
                class="w-full min-h-[58px] p-4 rounded-2xl border-2 ${cls} text-left flex items-center gap-3 transition shadow-2xs">
                <span class="w-8 h-8 rounded-xl bg-surface-100 dark:bg-surface-800 border border-surface-300 dark:border-surface-700 text-xs font-black flex items-center justify-center flex-shrink-0 text-surface-700 dark:text-surface-200">${String.fromCharCode(65 + idx)}</span>
                <span class="${gradeNum <= 2 ? 'text-base sm:text-lg font-black' : 'text-sm sm:text-base font-extrabold'} leading-snug">${esc(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    },

    // =========================================================================
    // MAIN MODAL RENDERER (COOLDOWN / COMPLETION / HOMEWORK DONE / ACTIVE 1-Q!)
    // =========================================================================
    renderPlayerModal() {
      ensurePlayerStyles();
      let modal = document.getElementById('myro-primary-player-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'myro-primary-player-modal';
        modal.className = 'fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto';
        document.body.appendChild(modal);
      }

      // --- STATE A0: ALL FRESH QUESTIONS COMPLETED (EXPLICIT REVISION / ANOTHER WORLD OFFER!) ---
      if (this.exhaustedData && !this.session) {
        const ex = this.exhaustedData;
        const gNum = Number(document.body.dataset.gradeNumber || 1);
        const rev = ex.suggestedRevision || {};
        const recs = ex.recommendations || [];
        modal.innerHTML = `
          <div class="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-surface-900 border-4 border-emerald-400 shadow-2xl p-6 sm:p-8 space-y-6 text-center" data-primary-exhausted-screen="1">
            <div class="flex items-center justify-center gap-3">
              ${getMaturingCompanion(gNum, 'celebrate', 84)}
              ${getIllustration('trophy', 68)}
            </div>
            <div class="space-y-2">
              <span class="px-4 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black uppercase tracking-wider">★ All Fresh Questions Completed!</span>
              <h2 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white">You Explored Every New Question in ${esc(ex.subjectName || 'This World')}!</h2>
              <p class="text-sm font-semibold text-surface-600 dark:text-surface-300">${esc(ex.message || 'Would you like to start an explicitly labelled Revision & Review session or explore another learning world?')}</p>
            </div>
            <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
              ${rev.subjectId ? `
                <button type="button" id="btn-exhausted-start-revision"
                  onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(rev.subjectId)}', category: 'remember', activityKey: '${esc(rev.activityKey || 'revision-review')}', title: '${esc(rev.title || 'Revision & Review')}', forceNew: true })"
                  class="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black shadow-md transition">
                  ↻ Start Revision &amp; Review →
                </button>
              ` : ''}
              <button type="button" onclick="document.getElementById('myro-primary-player-modal')?.remove()"
                class="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-2xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 text-surface-800 dark:text-white text-sm font-black transition">
                Explore Another World
              </button>
            </div>
            ${recs.length > 0 ? `
              <div class="space-y-2 text-left pt-2">
                <div class="text-xs font-black uppercase tracking-wider text-teal-700">Fresh Learning Worlds Ready Now:</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${recs.slice(0, 2).map(r => `
                    <button type="button"
                      onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(r.subjectKey)}', category: '${esc(r.category)}', topicSlug: '${esc(r.topicSlug || '')}', activityKey: '${esc(r.activityKey)}', title: '${esc(r.title)}' })"
                      class="p-4 rounded-2xl bg-teal-50/70 border-2 border-teal-200 hover:border-teal-500 text-left space-y-1 transition">
                      <div class="text-[10px] font-black uppercase text-teal-700">${esc(r.subjectName)}</div>
                      <div class="text-sm font-black text-surface-900">${esc(r.title)}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        `;
        return;
      }

      // --- STATE A: EXACT LIVE 24-HOUR COOLDOWN SCREEN ---
      if (this.cooldownData && !this.session) {
        const cd = this.cooldownData.cooldown || {};
        const recs = this.cooldownData.recommendations || [];
        const gNum = Number(document.body.dataset.gradeNumber || 1);
        const remMs = cd.expiresAtMs ? Math.max(0, Number(cd.expiresAtMs) - getServerNowEstimateMs()) : Number(cd.remainingMs || 0);
        const liveCountdown = formatCountdownText(remMs, gNum);
        const unlockTimeStr = cd.expiresAt
          ? (() => { try { return new Date(cd.expiresAt).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }); } catch (_e) { return ''; } })()
          : '';

        modal.innerHTML = `
          <div class="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-surface-900 border-2 border-amber-300 shadow-2xl p-6 sm:p-8 space-y-6 text-center" data-primary-cooldown-screen="1">
            <div class="flex items-center justify-center gap-3">
              ${getMaturingCompanion(gNum, 'happy', 82)}
              ${getIllustration('trophy', 68)}
            </div>
            <div class="space-y-2.5">
              <span class="px-4 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black uppercase tracking-wider">★ Adventure Completed!</span>
              <h2 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white">
                Great work! You finished this adventure!
              </h2>
              <div class="inline-flex flex-col items-center gap-1 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-teal-50 dark:from-amber-950/50 dark:to-teal-950/50 border-2 border-amber-300">
                <div class="text-base sm:text-lg font-black text-amber-950 dark:text-amber-100"
                  id="primary-live-cooldown-timer"
                  data-live-cooldown-expires="${Number(cd.expiresAtMs || 0)}"
                  data-live-cooldown-grade="${gNum}"
                  data-live-cooldown-prefix="${gNum <= 2 ? 'Your next adventure is ready in ' : 'Next fresh question set unlocks in '}">
                  ${gNum <= 2 ? `Your next adventure is ready in ${esc(liveCountdown)}` : `Next fresh question set unlocks in ${esc(liveCountdown)}`}
                </div>
                ${gNum >= 3 && unlockTimeStr ? `<div class="text-xs font-bold text-teal-800 dark:text-teal-200">Exact unlock time: ${esc(unlockTimeStr)} (fresh questions ready!)</div>` : '<div class="text-xs font-bold text-teal-800 dark:text-teal-200">Brand-new questions will be waiting for you!</div>'}
              </div>
              <p class="text-sm font-semibold text-surface-600 dark:text-surface-300">You can still explore other topics and learning worlds right now!</p>
            </div>
            ${recs.length > 0 ? `
              <div class="space-y-2.5 text-left">
                <div class="text-xs font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">Open Adventures Ready Right Now:</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${recs.slice(0, 4).map(r => `
                    <button type="button"
                      onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(r.subjectKey)}', category: '${esc(r.category)}', topicSlug: '${esc(r.topicSlug || '')}', activityKey: '${esc(r.activityKey)}', title: '${esc(r.title)}' })"
                      class="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border-2 border-teal-200 dark:border-teal-800 hover:border-teal-500 text-left space-y-1 transition">
                      <div class="text-[10px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">${esc(r.subjectName)}</div>
                      <div class="text-sm font-black text-surface-900 dark:text-white">${esc(r.title)}</div>
                      <div class="text-xs font-semibold text-surface-600 dark:text-surface-300">${esc(r.ctaLabel || 'Play Now →')}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            <button type="button" onclick="document.getElementById('myro-primary-player-modal')?.remove()"
              class="min-h-[48px] px-7 py-3 rounded-2xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 text-surface-800 dark:text-white text-sm font-black transition">
              Back to My Learning
            </button>
          </div>
        `;
        startCooldownTicker();
        return;
      }

      // --- STATE B: TEACHER PREVIEW OR HOMEWORK SUBMISSION COMPLETE ---
      if (this.hwSubmitResult) {
        const r = this.hwSubmitResult;
        const gNum = this._getGradeNum();
        if (r.previewDone) {
          modal.innerHTML = `
            <div class="w-full max-w-xl rounded-3xl bg-white border-4 border-teal-400 shadow-2xl p-6 sm:p-8 text-center space-y-5" data-teacher-preview-complete="1">
              <div class="flex justify-center">${getMaturingCompanion(gNum, 'celebrate', 88)}</div>
              <span class="px-4 py-1 rounded-full bg-teal-100 text-teal-900 text-xs font-black uppercase">Teacher Student Preview Complete</span>
              <h2 class="text-2xl font-black text-slate-900">All ${Number(r.totalQuestions || 0)} Interactive Tasks Verified!</h2>
              <p class="text-sm font-semibold text-slate-600">You just experienced the exact Grade ${gNum} student interface with drag-and-drop, visual matching, and Mia the Companion. No student data or rewards were modified during preview.</p>
              <button type="button" onclick="document.getElementById('myro-primary-player-modal')?.remove()"
                class="min-h-[48px] px-7 py-3 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-black shadow-md">
                Return to Assignment Builder
              </button>
            </div>
          `;
          return;
        }
        const sub = r.submission || r;
        const awaiting = sub.status === 'awaiting_marking';
        modal.innerHTML = `
          <div class="w-full max-w-xl rounded-3xl bg-gradient-to-b from-emerald-50 via-white to-amber-50/40 border-4 border-emerald-400 shadow-2xl p-6 sm:p-8 text-center space-y-5" data-homework-submitted-screen="1">
            <div class="flex items-center justify-center gap-3">
              ${getMaturingCompanion(gNum, 'celebrate', 88)}
              ${getIllustration('trophy', 66)}
            </div>
            <span class="px-4 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black uppercase tracking-wider">✓ Homework Handed In!</span>
            <h2 class="text-2xl sm:text-3xl font-black text-surface-900">Well Done! Your Homework Was Sent to ${esc(this.hwMeta?.teacher || 'Your Teacher')}!</h2>
            <p class="text-sm font-semibold text-surface-600">${esc(this.hwMeta?.title || 'Homework')}</p>
            <div class="flex items-center justify-center gap-3 flex-wrap">
              ${awaiting
                ? `<span class="px-5 py-2.5 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-950 font-black text-sm">Awaiting Teacher Marking</span>`
                : `<span class="px-5 py-2.5 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-950 font-black text-base">Score: ${Number(sub.score ?? sub.autoScore ?? 0)} / ${Number(sub.maxMarks ?? sub.maxScore ?? 0)} (${Number(sub.percentage ?? 0)}%)</span>`}
              ${Number(r.xpEarned || sub.earnedXp || 0) > 0 ? `<span class="px-5 py-2.5 rounded-2xl bg-teal-100 border-2 border-teal-300 text-teal-950 font-black text-base">+${Number(r.xpEarned || sub.earnedXp)} XP</span>` : ''}
            </div>
            <button type="button" id="btn-hw-complete-close" onclick="document.getElementById('myro-primary-player-modal')?.remove()"
              class="min-h-[48px] px-8 py-3 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-sm sm:text-base font-black shadow-md">
              Back to My Homework
            </button>
          </div>
        `;
        return;
      }

      // --- STATE C: ADVENTURE COMPLETION CELEBRATION SCREEN + LIVE 24H TIMER ---
      if (this.completionData) {
        const d = this.completionData;
        const stars = Number(d.starsAwarded || 3);
        const recs = d.recommendations || [];
        const gNum = Number(this.session?.gradeNum || 1);
        const cd = d.cooldown || {};
        const remMs = cd.expiresAtMs ? Math.max(0, Number(cd.expiresAtMs) - getServerNowEstimateMs()) : Number(cd.remainingMs || 24 * 3600 * 1000);
        const liveCountdown = formatCountdownText(remMs, gNum);

        modal.innerHTML = `
          <div class="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-amber-50/85 via-white to-teal-50/50 dark:from-surface-900 dark:to-teal-950/40 border-4 border-amber-300 shadow-2xl p-6 sm:p-8 space-y-6 text-center" data-primary-completion-screen="1">
            <div class="flex items-center justify-center gap-3">
              ${getMaturingCompanion(gNum, 'celebrate', 82)}
              <div class="flex items-center gap-1.5">
                ${Array.from({ length: 3 }, (_, i) => `<div class="${i < stars ? 'myro-star-pop' : 'opacity-25'}">${getIllustration('star', i === 1 ? 62 : 46)}</div>`).join('')}
              </div>
            </div>
            <div class="space-y-1.5">
              <span class="px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black uppercase tracking-wider">★ Activity Finished!</span>
              <h2 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white">${d.scorePct >= 80 ? 'Amazing Work, Champion!' : 'Well Done — You Finished Every Question!'}</h2>
              <p class="text-sm font-semibold text-surface-600 dark:text-surface-300">
                You got <strong>${Number(d.correctCount || 0)} out of ${Number(d.totalQuestions || 0)}</strong> right in ${esc(this.session?.title || 'this adventure')}!
              </p>
            </div>
            <div class="flex items-center justify-center gap-3 flex-wrap">
              <div class="px-5 py-3 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-950 font-black text-base">+${stars} ★ Earned</div>
              <div class="px-5 py-3 rounded-2xl bg-teal-100 border-2 border-teal-300 text-teal-950 font-black text-base">+${Number(d.totalXpAwardedThisRun || d.xpAwarded || 0)} XP</div>
              <div class="px-5 py-3 rounded-2xl bg-purple-100 border-2 border-purple-300 text-purple-950 font-black text-base">Total: ★ ${Number(d.starsEarned || 0)} Stars</div>
            </div>
            <p class="text-xs font-extrabold text-teal-800 dark:text-teal-200 bg-teal-50/80 dark:bg-teal-950/40 px-4 py-2 rounded-xl border border-teal-200 dark:border-teal-800 inline-block">
              You earned +${Number(d.totalXpAwardedThisRun || d.xpAwarded || 0)} XP and +${stars} ★ for completing your adventure!
            </p>
            <div class="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 text-xs sm:text-sm font-black text-amber-900 dark:text-amber-200"
              data-live-cooldown-expires="${Number(cd.expiresAtMs || 0)}"
              data-live-cooldown-grade="${gNum}"
              data-live-cooldown-prefix="★ Your next adventure is ready in ">
              ★ Your next adventure is ready in ${esc(liveCountdown)}
            </div>
            ${recs.length > 0 ? `
              <div class="space-y-2.5 text-left pt-2">
                <div class="text-xs font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">What Would You Like to Do Next?</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${recs.slice(0, 2).map(r => `
                    <button type="button"
                      onclick="MyroPrimaryPlayer.startActivity({ subjectId: '${esc(r.subjectKey)}', category: '${esc(r.category)}', topicSlug: '${esc(r.topicSlug || '')}', activityKey: '${esc(r.activityKey)}', title: '${esc(r.title)}' })"
                      class="p-4 rounded-2xl bg-white dark:bg-surface-900 border-2 border-teal-200 dark:border-teal-800 hover:border-teal-500 text-left space-y-1 transition shadow-2xs">
                      <div class="text-[10px] font-black uppercase tracking-wider text-teal-700">${esc(r.categoryLabel || r.subjectName)}</div>
                      <div class="text-sm font-black text-surface-900 dark:text-white">${esc(r.title)}</div>
                      <div class="text-xs font-bold text-teal-700">${esc(r.ctaLabel || (gNum <= 2 ? "Let's Play →" : 'Start Next →'))}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            <button type="button" id="btn-primary-completion-done" onclick="document.getElementById('myro-primary-player-modal')?.remove()"
              class="min-h-[48px] px-8 py-3 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-sm sm:text-base font-black shadow-md transition">
              Back to My Learning
            </button>
          </div>
        `;
        startCooldownTicker();
        return;
      }

      // --- STATE D: STRICT ONE-QUESTION-AT-A-TIME ACTIVE STAGE ---
      const q = this._getActiveQuestion();
      if (!q) return;
      const gNum = this._getGradeNum();
      const isHw = this.mode === 'homework';
      const isPrev = this.mode === 'preview';
      const totalQuestions = this.mode === 'adventure' ? this.session.totalQuestions : this.hwQuestions.length;
      const currentIdx = this.mode === 'adventure' ? this.session.currentIndex : this.hwIndex;
      const questionNumber = currentIdx + 1;
      const headerTitle = this.mode === 'adventure' ? this.session.title : (this.hwMeta?.title || 'Interactive Homework');
      const headerSub = this.mode === 'adventure'
        ? `${this.session.grade} • ${this.session.subjectName}`
        : `${isPrev ? 'TEACHER STUDENT PREVIEW • ' : 'MY HOMEWORK • '}Grade ${gNum} • ${this.hwMeta?.subjectName || ''}`;

      const fb = this.feedback;
      const micro = this.microFeedback;
      const canAdvance = Boolean(fb && fb.canAdvance);
      const isLast = currentIdx >= totalQuestions - 1;
      const answerReady = this._hasAnswerReady();

      // Dynamic Mia Companion mood reacts live to the child's state!
      let miaMood = 'idle';
      if ((fb && fb.isCorrect) || (micro && micro.type === 'correct')) miaMood = 'celebrate';
      else if ((fb && !fb.isCorrect) || (micro && micro.type === 'retry')) miaMood = 'encourage';
      else if (this.hintVisible) miaMood = 'thinking';
      const miaLine = (micro && micro.text)
        ? micro.text
        : (fb && fb.isCorrect
          ? getCompanionLine(gNum, 'celebrate')
          : (fb && fb.allowRetry ? getCompanionLine(gNum, 'retry') : getCompanionLine(gNum, q.questionType)));

      // Step Progress Dots
      let stepsHtml = '';
      if (this.mode === 'adventure') {
        stepsHtml = (this.session.progressSteps || []).map((st, idx) => {
          if (st === 'correct') return `<span class="w-7 h-7 rounded-full bg-amber-400 text-white text-xs font-black flex items-center justify-center shadow-2xs" title="Question ${idx + 1}: Correct">★</span>`;
          if (st === 'reviewed') return `<span class="w-7 h-7 rounded-full bg-sky-500 text-white text-xs font-black flex items-center justify-center" title="Question ${idx + 1}: Reviewed">✓</span>`;
          if (st === 'active') return `<span class="w-8 h-8 rounded-full bg-[#128F88] text-white text-xs font-black flex items-center justify-center ring-4 ring-teal-200 dark:ring-teal-900" title="Current Question">${idx + 1}</span>`;
          return `<span class="w-6 h-6 rounded-full bg-surface-200 dark:bg-surface-800 text-surface-500 text-[11px] font-bold flex items-center justify-center">${idx + 1}</span>`;
        }).join('');
      } else {
        stepsHtml = this.hwQuestions.map((_, idx) => {
          const isCur = idx === currentIdx;
          const hasAns = Boolean(this.hwAnswers[idx]);
          return `<button type="button" onclick="MyroPrimaryPlayer.hwGoTo(${idx})" class="${isCur ? 'w-8 h-8 bg-[#128F88] text-white ring-4 ring-teal-200' : (hasAns ? 'w-7 h-7 bg-emerald-500 text-white' : 'w-7 h-7 bg-surface-200 text-surface-600')} rounded-full text-xs font-black flex items-center justify-center transition">${hasAns && !isCur ? '✓' : idx + 1}</button>`;
        }).join('');
      }

      // Main Feedback Area
      let feedbackHtml = '';
      if (fb) {
        if (fb.isCorrect) {
          feedbackHtml = renderCelebrationBanner(fb, gNum);
        } else if (fb.allowRetry) {
          feedbackHtml = `
            <div id="primary-q-feedback" role="status" aria-live="polite" data-feedback-status="retry" class="p-4 rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100 space-y-1.5 myro-gentle-shake">
              <div class="text-sm sm:text-base font-black flex items-center gap-2"><span aria-hidden="true">💡</span><span>${esc(fb.encouragement || "Good try! Let's work it out together.")}</span></div>
              ${fb.hint ? `<p class="text-xs sm:text-sm font-semibold"><strong>Helpful Clue:</strong> ${esc(fb.hint)}</p>` : ''}
            </div>
          `;
        } else {
          feedbackHtml = `
            <div id="primary-q-feedback" role="status" aria-live="polite" data-feedback-status="explained" class="p-4 rounded-2xl border-2 border-sky-400 bg-sky-50 dark:bg-sky-950/50 text-sky-950 dark:text-sky-100 space-y-1.5">
              <div class="text-sm font-black flex items-center gap-2"><span aria-hidden="true">↻</span><span>${esc(fb.encouragement || "Let's learn this one together:")}</span></div>
              ${fb.correctAnswer ? `<div class="text-xs sm:text-sm font-extrabold text-teal-800 dark:text-teal-200">Correct Answer: ${esc(fb.correctAnswer)}</div>` : ''}
              ${fb.explanation ? `<p class="text-xs sm:text-sm font-semibold leading-relaxed">${esc(fb.explanation)}</p>` : ''}
            </div>
          `;
        }
      } else if (micro) {
        const isGood = micro.type === 'correct';
        const isRetry = micro.type === 'retry';
        feedbackHtml = `
          <div id="primary-q-micro-feedback" role="status" aria-live="polite" data-micro-status="${esc(micro.type)}"
            class="p-3.5 rounded-2xl border-2 flex items-center gap-3 text-xs sm:text-sm font-extrabold ${
              isGood ? 'bg-emerald-50 border-emerald-400 text-emerald-900 myro-star-pop' : (isRetry ? 'bg-amber-50 border-amber-400 text-amber-950 myro-gentle-shake' : 'bg-teal-50 border-teal-300 text-teal-900')
            }">
            <span aria-hidden="true">${isGood ? '★' : (isRetry ? '💡' : '✓')}</span>
            <div class="min-w-0 flex-1">
              <div>${esc(micro.text)}</div>
              ${micro.hint ? `<div class="text-xs font-semibold opacity-90 mt-0.5">${esc(micro.hint)}</div>` : ''}
            </div>
          </div>
        `;
      }

      const isAdv = this.mode === 'adventure';
      const isRevSession = isAdv && Boolean(this.session && this.session.isRevision);
      const sessionModeAttr = isAdv ? (isRevSession ? 'revision' : 'normal') : this.mode;
      const modePillHtml = isAdv
        ? (isRevSession
          ? `<span data-session-mode-pill="revision" class="px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 border border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200 text-[10px] font-black uppercase tracking-wider">↻ Revision &amp; Review</span>`
          : `<span data-session-mode-pill="normal" class="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-[10px] font-black uppercase tracking-wider">✦ New Learning</span>`)
        : '';

      modal.innerHTML = `
        <div class="w-full max-w-3xl max-h-[94vh] overflow-y-auto rounded-3xl bg-white dark:bg-surface-900 border-2 ${isPrev ? 'border-indigo-400' : (isRevSession ? 'border-indigo-300 dark:border-indigo-700' : 'border-teal-200 dark:border-teal-800')} shadow-2xl p-5 sm:p-7 space-y-5"
          data-primary-one-question-player="1" data-player-mode="${esc(this.mode)}" data-session-mode="${esc(sessionModeAttr)}" data-question-type="${esc(q.questionType)}" data-question-id="${esc(q.id)}" data-question-index="${currentIdx}">
          ${isPrev ? `
            <div class="px-4 py-2 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-extrabold flex items-center justify-between gap-2">
              <span>👁️ Interactive Teacher Preview Mode — Test drag-and-drop &amp; answers exactly as your Grade ${gNum} students will!</span>
              <button type="button" onclick="document.getElementById('myro-primary-player-modal')?.remove()" class="px-2.5 py-1 rounded-lg bg-white border border-indigo-300 text-indigo-800 font-black">Exit Preview</button>
            </div>
          ` : ''}
          ${isRevSession ? `
            <div data-revision-banner="1" class="px-4 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-950 dark:text-indigo-100 text-xs font-extrabold flex items-center justify-between gap-2">
              <span>↻ <strong>Revision &amp; Review Mode:</strong> Revisiting topics you have already learned to make your memory even stronger!</span>
            </div>
          ` : ''}
          ${isAdv && this.session?.notice ? `
            <div class="px-4 py-2 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold">${esc(this.session.notice)}</div>
          ` : ''}

          <!-- Clean Single-Focus Header -->
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-100 dark:border-surface-800">
            <div class="flex items-center gap-3 min-w-0">
              <div class="flex-shrink-0" data-mia-companion-grade="${gNum}" data-mia-mood="${miaMood}">${getMaturingCompanion(gNum, miaMood, 56)}</div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">${esc(headerSub)}</span>
                  ${modePillHtml}
                </div>
                <h2 class="text-sm sm:text-base font-black text-surface-900 dark:text-white truncate">${esc(headerTitle)}</h2>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0 flex-wrap">
              ${renderSfxToggle('btn-player-sfx-toggle', true)}
              <span id="primary-q-counter" class="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs font-black">
                Question ${questionNumber} of ${totalQuestions}
              </span>
              <button type="button" onclick="MyroPrimaryPlayer.saveAndExit()" class="px-3 py-1.5 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 text-surface-700 dark:text-surface-200 text-xs font-extrabold transition" title="Progress is saved automatically">
                ${isPrev ? 'Close' : 'Save & Exit'}
              </button>
            </div>
          </div>

          <!-- Visual Step Progress Indicator -->
          <div class="flex flex-wrap items-center justify-center gap-1.5 py-0.5" aria-label="Activity progress">
            ${stepsHtml}
          </div>

          <!-- Myro Monster Friendly Guide -->
          <div class="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50/80 via-white to-teal-50/70 dark:from-amber-950/30 dark:to-teal-950/30 border border-amber-200/80 dark:border-teal-800 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-surface-700 dark:text-surface-200">
            <span class="px-2 py-0.5 rounded-lg bg-amber-200/80 text-amber-950 text-[10px] font-black uppercase flex-shrink-0" data-myro-monster-name="1">${esc(global.MyroIllustrations?.getMonsterMeta ? global.MyroIllustrations.getMonsterMeta().name : 'Bubu')}</span>
            <span>${esc(miaLine)}</span>
          </div>

          <!-- SINGLE ACTIVE QUESTION CARD (Smooth slide-in transition!) -->
          <div class="space-y-4 myro-q-slide-in" data-active-question-card="1">
            ${q.passage ? `<div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm font-semibold text-surface-800 leading-relaxed whitespace-pre-line">${esc(q.passage)}</div>` : ''}
            <div class="flex flex-wrap items-start justify-between gap-3">
              <h3 id="primary-q-prompt" class="${gNum <= 2 ? 'text-xl sm:text-2xl font-black' : 'text-lg sm:text-xl font-extrabold'} text-surface-900 dark:text-white leading-snug flex-1">
                ${esc(q.prompt)}
              </h3>
              ${q.hint && !canAdvance && !isHw ? `
                <button type="button" onclick="MyroPrimaryPlayer.toggleHint()" class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-extrabold flex-shrink-0 transition">
                  ${this.hintVisible ? 'Hide Clue' : 'Need a Clue?'}
                </button>
              ` : ''}
            </div>

            ${this.hintVisible && q.hint && !canAdvance ? `
              <div class="p-3 rounded-2xl bg-amber-50/85 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-950">
                <strong>Clue:</strong> ${esc(q.hint)}
              </div>
            ` : ''}

            ${renderQuestionVisual(q.visual, gNum)}

            ${this.renderQuestionBody(q, gNum)}
          </div>

          <!-- Feedback Area -->
          ${feedbackHtml}

          <!-- Action Footer -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-surface-100 dark:border-surface-800">
            <div class="text-xs font-bold text-surface-500">
              ${isHw && currentIdx > 0
                ? `<button type="button" onclick="MyroPrimaryPlayer.hwGoTo(${currentIdx - 1})" class="px-4 py-2 rounded-xl border border-surface-300 bg-white hover:bg-surface-50 text-surface-700 font-extrabold">← Previous Task</button>`
                : (this.mode === 'adventure'
                  ? (this.session.totalQuestions - this.session.answeredCount > 0 ? `${this.session.totalQuestions - this.session.answeredCount} question${this.session.totalQuestions - this.session.answeredCount === 1 ? '' : 's'} remaining` : 'Final question ready!')
                  : `Task ${questionNumber} of ${totalQuestions}`)}
            </div>
            <div class="flex items-center gap-3">
              ${isHw ? `
                <button type="button" id="primary-q-check-btn" onclick="MyroPrimaryPlayer.checkAnswer()" ${(!answerReady || this.busy) ? 'disabled' : ''}
                  class="min-h-[50px] px-7 py-3 rounded-2xl ${isLast ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#128F88] hover:bg-[#0D756F]'} disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm sm:text-base font-black shadow-md transition">
                  ${isLast ? 'Hand In My Homework ★' : 'Save & Next Task →'}
                </button>
              ` : (!canAdvance ? `
                <button type="button" id="primary-q-check-btn" onclick="MyroPrimaryPlayer.checkAnswer()" ${(!answerReady || this.busy) ? 'disabled' : ''}
                  class="min-h-[50px] px-7 py-3 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm sm:text-base font-black shadow-md transition">
                  ${fb && fb.allowRetry ? 'Check My Answer Again' : 'Check My Answer'}
                </button>
              ` : `
                <button type="button" id="primary-q-next-btn" onclick="MyroPrimaryPlayer.nextQuestion()" ${this.busy ? 'disabled' : ''}
                  class="min-h-[50px] px-8 py-3 rounded-2xl ${isLast ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-[#128F88] hover:bg-[#0D756F] text-white'} text-sm sm:text-base font-black shadow-md hover:scale-[1.02] transition">
                  ${isLast ? (isPrev ? 'Finish Preview ✓' : 'Finish & Collect Stars ★') : 'Next Question →'}
                </button>
              `)}
            </div>
          </div>
        </div>
      `;

      if ((q.questionType === 'short-answer' || q.questionType === 'written') && !canAdvance) {
        const inp = document.getElementById('primary-short-answer-input');
        if (inp) setTimeout(() => inp.focus(), 40);
      }
    }
  };

  global.MyroPrimaryPlayer = {
    openWorldStage: (subjectId, opts) => Player.openWorldStage(subjectId, opts),
    startActivity: (params) => Player.startActivity(params),
    openHomeworkPreview: (opts) => Player.openHomeworkPreview(opts),
    openTeacherAssignment: (asg, opts) => Player.openTeacherAssignment(asg, opts),
    saveAndExit: () => Player.saveAndExit(),
    hwGoTo: (idx) => Player.hwGoTo(idx),
    toggleCounterPick: (idx) => Player.toggleCounterPick(idx),
    selectOption: (val) => Player.selectOption(val),
    toggleMultiSelect: (idx) => Player.toggleMultiSelect(idx),
    setShortAnswer: (val) => Player.setShortAnswer(val),
    tapWordTile: (idx) => Player.tapWordTile(idx),
    removeWordSlot: (pos) => Player.removeWordSlot(pos),
    clearWordBuilder: () => Player.clearWordBuilder(),
    selectSeqBlank: (idx) => Player.selectSeqBlank(idx),
    pickSeqChoice: (val) => Player.pickSeqChoice(val),
    moveOrderItem: (pos, delta) => Player.moveOrderItem(pos, delta),
    reorderItem: (fromIdx, toIdx) => Player.reorderItem(fromIdx, toIdx),
    selectMatchLeft: (idx) => Player.selectMatchLeft(idx),
    selectMatchRight: (val) => Player.selectMatchRight(val),
    unpairMatch: (idx) => Player.unpairMatch(idx),
    selectSortItem: (id) => Player.selectSortItem(id),
    placeSortItem: (bucketId, draggedId) => Player.placeSortItem(bucketId, draggedId),
    unplaceSortItem: (id) => Player.unplaceSortItem(id),
    toggleHint: () => Player.toggleHint(),
    checkAnswer: () => Player.checkAnswer(),
    nextQuestion: () => Player.nextQuestion(),
    showBadgeCelebration: (badges, onDone) => BadgeCelebration.show(badges, onDone),
    nextBadgeCelebration: () => BadgeCelebration.next(),
    _startDrag: (ev, el) => DragCtrl.start(ev, el),
    _player: Player
  };
})(typeof window !== 'undefined' ? window : globalThis);

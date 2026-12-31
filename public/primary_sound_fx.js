/**
 * Myro Educational Platform — Professional Multi-Variation Non-Verbal Sound Effects Engine (V2)
 *
 * STRICTLY NON-VERBAL SOUND EFFECTS ONLY:
 *   - ZERO voiceovers, ZERO spoken instructions, ZERO narration, ZERO TTS / speechSynthesis, ZERO talking mascot.
 *   - Pre-synthesizes a rich, varied collection of warm celesta/marimba/harp AudioBuffers ONCE into memory:
 *       * correct (4 distinct musical variations rotating smoothly so answers never sound repetitive!)
 *       * incorrect (2 gentle, soft, non-scary wooden marimba variations)
 *       * star (3 bright golden glockenspiel sparkle pings)
 *       * badge (2 special celebratory multi-note achievement fanfares)
 *       * complete (joyful triumphant completion cadence)
 *       * levelUp (shimmering milestone progression arpeggio)
 *       * snap (subtle soft wooden placement pop ONLY on drag-and-drop snap)
 *   - Voice-stealing & cooldown guards prevent overlapping or distorted sounds.
 *   - Autoplay-safe (unlocks on first user gesture) and 100% non-blocking.
 *   - Persistent Sound Effects On/Off toggle (localStorage + /api/primary/preferences).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'myro_sfx_enabled';
  const CATEGORIES = ['correct', 'incorrect', 'star', 'badge', 'complete', 'levelUp', 'snap'];

  let _ctx = null;
  let _buffers = null; // Map category -> Array<AudioBuffer>
  let _unlocked = false;
  let _enabled = true;
  const _activeSources = {};
  const _lastPlayedMs = {};
  const _variantCursor = {};
  const _variantsPlayed = {};
  const _playCounts = {
    correct: 0,
    incorrect: 0,
    star: 0,
    badge: 0,
    complete: 0,
    levelUp: 0,
    snap: 0
  };
  let _lastPlayed = null;
  const _errors = [];
  const _listeners = new Set();

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'false' || saved === '0') _enabled = false;
    else if (saved === 'true' || saved === '1') _enabled = true;
  } catch (_e) {}

  function getAuthHeaders() {
    const h = { 'Content-Type': 'application/json' };
    try {
      const tok = localStorage.getItem('myro_student_token')
        || localStorage.getItem('myro_independent_token')
        || localStorage.getItem('myro_session_token')
        || localStorage.getItem('myro_teacher_token');
      if (tok) h['Authorization'] = 'Bearer ' + tok;
    } catch (_e) {}
    return h;
  }

  function buildToneBuffer(ctx, notes, durationSec, masterGain) {
    const sr = ctx.sampleRate || 44100;
    const totalSamples = Math.max(1, Math.floor(sr * durationSec));
    const buffer = ctx.createBuffer(1, totalSamples, sr);
    const data = buffer.getChannelData(0);

    for (const n of notes) {
      const startSample = Math.max(0, Math.floor((n.start || 0) * sr));
      const lenSamples = Math.max(1, Math.floor((n.dur || 0.14) * sr));
      const endSample = Math.min(totalSamples, startSample + lenSamples);
      const freq = n.freq || 440;
      const amp = (n.amp !== undefined ? n.amp : 0.35) * (masterGain || 0.55);
      const h2 = n.h2 !== undefined ? n.h2 : 0.22;
      const h3 = n.h3 !== undefined ? n.h3 : 0.07;
      const attackSamples = Math.max(1, Math.floor(0.008 * sr));

      for (let i = startSample; i < endSample; i++) {
        const localIdx = i - startSample;
        const t = localIdx / sr;
        const normPos = localIdx / lenSamples;
        const envAttack = localIdx < attackSamples ? (localIdx / attackSamples) : 1;
        const envDecay = Math.pow(1 - normPos, n.curve || 2.1);
        const env = envAttack * envDecay;
        const w = 2 * Math.PI * freq * t;
        data[i] += (Math.sin(w) + h2 * Math.sin(2 * w) + h3 * Math.sin(3 * w)) * amp * env;
      }
    }

    for (let i = 0; i < totalSamples; i++) {
      data[i] = Math.tanh(data[i]);
    }
    return buffer;
  }

  function ensureContextAndBuffers() {
    if (_buffers && _ctx) return true;
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!_ctx) _ctx = new AudioCtx();
      if (!_buffers) {
        _buffers = {
          // 1. Correct answer — 4 distinct cheerful celesta/marimba variations!
          correct: [
            // Variation A: C5 -> E5 -> G5 bright triad
            buildToneBuffer(_ctx, [
              { freq: 523.25, start: 0.00, dur: 0.14, amp: 0.36, h2: 0.24 },
              { freq: 659.25, start: 0.07, dur: 0.16, amp: 0.38, h2: 0.24 },
              { freq: 783.99, start: 0.14, dur: 0.22, amp: 0.42, h2: 0.20 }
            ], 0.38, 0.52),
            // Variation B: D5 -> F#5 -> A5 warm sunlit lift
            buildToneBuffer(_ctx, [
              { freq: 587.33, start: 0.00, dur: 0.13, amp: 0.36, h2: 0.22 },
              { freq: 739.99, start: 0.065, dur: 0.15, amp: 0.38, h2: 0.22 },
              { freq: 880.00, start: 0.13, dur: 0.22, amp: 0.42, h2: 0.18 }
            ], 0.37, 0.50),
            // Variation C: G5 -> B5 -> D6 joyful sparkle hop
            buildToneBuffer(_ctx, [
              { freq: 783.99, start: 0.00, dur: 0.12, amp: 0.34, h2: 0.24 },
              { freq: 987.77, start: 0.07, dur: 0.14, amp: 0.36, h2: 0.20 },
              { freq: 1174.66, start: 0.14, dur: 0.20, amp: 0.38, h2: 0.16 }
            ], 0.36, 0.48),
            // Variation D: F5 -> A5 -> C6 playful marimba bloom
            buildToneBuffer(_ctx, [
              { freq: 698.46, start: 0.00, dur: 0.13, amp: 0.36, h2: 0.18 },
              { freq: 880.00, start: 0.07, dur: 0.15, amp: 0.38, h2: 0.18 },
              { freq: 1046.50, start: 0.14, dur: 0.22, amp: 0.42, h2: 0.16 }
            ], 0.38, 0.50)
          ],

          // 2. Incorrect answer — 2 soft, friendly, non-scary wooden marimba tones
          incorrect: [
            buildToneBuffer(_ctx, [
              { freq: 329.63, start: 0.00, dur: 0.11, amp: 0.28, h2: 0.09, h3: 0.02, curve: 2.6 },
              { freq: 277.18, start: 0.09, dur: 0.15, amp: 0.26, h2: 0.07, h3: 0.02, curve: 2.7 }
            ], 0.26, 0.40),
            buildToneBuffer(_ctx, [
              { freq: 349.23, start: 0.00, dur: 0.10, amp: 0.27, h2: 0.08, h3: 0.02, curve: 2.6 },
              { freq: 293.66, start: 0.09, dur: 0.15, amp: 0.25, h2: 0.07, h3: 0.02, curve: 2.7 }
            ], 0.26, 0.40)
          ],

          // 3. Stars — 3 bright golden glockenspiel star pings
          star: [
            buildToneBuffer(_ctx, [
              { freq: 880.00, start: 0.00, dur: 0.11, amp: 0.32, h2: 0.26, h3: 0.10 },
              { freq: 1318.51, start: 0.065, dur: 0.19, amp: 0.35, h2: 0.22, h3: 0.08 }
            ], 0.28, 0.45),
            buildToneBuffer(_ctx, [
              { freq: 987.77, start: 0.00, dur: 0.11, amp: 0.32, h2: 0.25, h3: 0.10 },
              { freq: 1479.98, start: 0.065, dur: 0.19, amp: 0.34, h2: 0.20, h3: 0.08 }
            ], 0.28, 0.44),
            buildToneBuffer(_ctx, [
              { freq: 1046.50, start: 0.00, dur: 0.10, amp: 0.30, h2: 0.24, h3: 0.09 },
              { freq: 1567.98, start: 0.06, dur: 0.18, amp: 0.34, h2: 0.20, h3: 0.08 }
            ], 0.27, 0.44)
          ],

          // 4. Badges — 2 memorable celebratory achievement fanfares
          badge: [
            buildToneBuffer(_ctx, [
              { freq: 523.25, start: 0.00, dur: 0.15, amp: 0.36, h2: 0.25, h3: 0.10 },
              { freq: 659.25, start: 0.09, dur: 0.15, amp: 0.38, h2: 0.25, h3: 0.10 },
              { freq: 783.99, start: 0.18, dur: 0.18, amp: 0.40, h2: 0.26, h3: 0.10 },
              { freq: 1046.50, start: 0.28, dur: 0.38, amp: 0.46, h2: 0.28, h3: 0.12, curve: 1.7 },
              { freq: 659.25, start: 0.28, dur: 0.34, amp: 0.22, h2: 0.14, h3: 0.05, curve: 1.8 },
              { freq: 783.99, start: 0.28, dur: 0.34, amp: 0.22, h2: 0.14, h3: 0.05, curve: 1.8 }
            ], 0.70, 0.56),
            buildToneBuffer(_ctx, [
              { freq: 587.33, start: 0.00, dur: 0.14, amp: 0.35, h2: 0.24, h3: 0.10 },
              { freq: 739.99, start: 0.085, dur: 0.14, amp: 0.37, h2: 0.24, h3: 0.10 },
              { freq: 880.00, start: 0.17, dur: 0.17, amp: 0.39, h2: 0.24, h3: 0.10 },
              { freq: 1174.66, start: 0.26, dur: 0.40, amp: 0.45, h2: 0.26, h3: 0.10, curve: 1.7 },
              { freq: 880.00, start: 0.26, dur: 0.35, amp: 0.22, h2: 0.12, h3: 0.04, curve: 1.8 }
            ], 0.70, 0.55)
          ],

          // 5. Activity completed — joyful triumphant cadence
          complete: [
            buildToneBuffer(_ctx, [
              { freq: 392.00, start: 0.00, dur: 0.12, amp: 0.34, h2: 0.22, h3: 0.08 },
              { freq: 493.88, start: 0.09, dur: 0.12, amp: 0.36, h2: 0.22, h3: 0.08 },
              { freq: 587.33, start: 0.18, dur: 0.14, amp: 0.38, h2: 0.22, h3: 0.08 },
              { freq: 783.99, start: 0.27, dur: 0.30, amp: 0.44, h2: 0.24, h3: 0.10, curve: 1.8 },
              { freq: 587.33, start: 0.27, dur: 0.26, amp: 0.20, h2: 0.12, h3: 0.04, curve: 1.8 }
            ], 0.60, 0.54)
          ],

          // 6. Level progression — shimmering ascending milestone chord
          levelUp: [
            buildToneBuffer(_ctx, [
              { freq: 587.33, start: 0.00, dur: 0.11, amp: 0.34, h2: 0.26, h3: 0.10 },
              { freq: 739.99, start: 0.075, dur: 0.12, amp: 0.36, h2: 0.26, h3: 0.10 },
              { freq: 880.00, start: 0.15, dur: 0.14, amp: 0.38, h2: 0.26, h3: 0.10 },
              { freq: 1174.66, start: 0.23, dur: 0.28, amp: 0.42, h2: 0.24, h3: 0.10, curve: 1.8 },
              { freq: 1479.98, start: 0.31, dur: 0.26, amp: 0.32, h2: 0.18, h3: 0.06, curve: 1.9 }
            ], 0.60, 0.52)
          ],

          // 7. Subtle snap ONLY on valid drag-and-drop placement
          snap: [
            buildToneBuffer(_ctx, [
              { freq: 440.00, start: 0.00, dur: 0.048, amp: 0.24, h2: 0.12, h3: 0.02, curve: 2.8 }
            ], 0.06, 0.26)
          ]
        };
      }
      return true;
    } catch (e) {
      _errors.push(String(e?.message || e));
      return false;
    }
  }

  function unlockOnGesture() {
    if (_unlocked && _ctx && _ctx.state === 'running') return;
    try {
      if (ensureContextAndBuffers() && _ctx) {
        if (_ctx.state === 'suspended' && typeof _ctx.resume === 'function') {
          _ctx.resume().catch(() => {});
        }
        _unlocked = true;
      }
    } catch (_e) {}
  }

  if (typeof document !== 'undefined') {
    ['pointerdown', 'keydown', 'click'].forEach(evt => {
      document.addEventListener(evt, unlockOnGesture, { passive: true, capture: true });
    });
  }

  function play(category) {
    if (!_enabled) return false;
    if (!CATEGORIES.includes(category)) return false;

    const now = Date.now();
    const minGap = category === 'snap' ? 65 : 140;
    if (_lastPlayedMs[category] && (now - _lastPlayedMs[category]) < minGap) {
      return false;
    }
    _lastPlayedMs[category] = now;

    // Rotate smoothly through distinct variations per category (zero monotony!)
    const varCount = { correct: 4, incorrect: 2, star: 3, badge: 2, complete: 1, levelUp: 1, snap: 1 }[category] || 1;
    const varIdx = (_variantCursor[category] || 0) % varCount;
    _variantCursor[category] = (varIdx + 1) % varCount;
    const varKey = `${category}_${varIdx + 1}`;
    _variantsPlayed[varKey] = (_variantsPlayed[varKey] || 0) + 1;

    _playCounts[category] = (_playCounts[category] || 0) + 1;
    _lastPlayed = { category, variant: varKey, atMs: now };

    try {
      if (!ensureContextAndBuffers() || !_ctx || !_buffers || !_buffers[category]) return true;
      if (_ctx.state === 'suspended' && typeof _ctx.resume === 'function') {
        _ctx.resume().catch(() => {});
      }

      if (_activeSources[category]) {
        try { _activeSources[category].stop(); } catch (_e) {}
        _activeSources[category] = null;
      }

      const pool = _buffers[category];
      const chosenBuf = pool[varIdx % pool.length];
      const src = _ctx.createBufferSource();
      src.buffer = chosenBuf;
      const gain = _ctx.createGain();
      gain.gain.value = 1.0;
      src.connect(gain);
      gain.connect(_ctx.destination);
      _activeSources[category] = src;
      src.onended = () => {
        if (_activeSources[category] === src) _activeSources[category] = null;
      };
      src.start(0);
      return true;
    } catch (e) {
      _errors.push(String(e?.message || e));
      return false;
    }
  }

  function isEnabled() {
    return Boolean(_enabled);
  }

  function _notifyUI() {
    try {
      document.querySelectorAll('[data-sfx-toggle]').forEach(btn => {
        btn.setAttribute('aria-pressed', _enabled ? 'true' : 'false');
        btn.setAttribute('data-sfx-state', _enabled ? 'on' : 'off');
        const lbl = btn.querySelector('[data-sfx-label]');
        if (lbl) lbl.textContent = _enabled ? 'Sound: On' : 'Sound: Off';
        const iconWrap = btn.querySelector('[data-sfx-icon]');
        if (iconWrap) iconWrap.innerHTML = getSpeakerSvg(_enabled, 16);
        btn.classList.toggle('bg-teal-50', _enabled);
        btn.classList.toggle('border-teal-300', _enabled);
        btn.classList.toggle('text-teal-800', _enabled);
        btn.classList.toggle('bg-surface-100', !_enabled);
        btn.classList.toggle('border-surface-300', !_enabled);
        btn.classList.toggle('text-surface-500', !_enabled);
      });
    } catch (_e) {}
    _listeners.forEach(fn => { try { fn(_enabled); } catch (_e) {} });
  }

  function setEnabled(nextVal, { syncServer = true } = {}) {
    _enabled = Boolean(nextVal);
    try { localStorage.setItem(STORAGE_KEY, _enabled ? 'true' : 'false'); } catch (_e) {}
    if (!_enabled) {
      for (const k of Object.keys(_activeSources)) {
        try { if (_activeSources[k]) _activeSources[k].stop(); } catch (_e) {}
        _activeSources[k] = null;
      }
    }
    _notifyUI();
    if (syncServer && typeof fetch === 'function') {
      fetch('/api/primary/preferences', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ soundEffectsEnabled: _enabled })
      }).catch(() => {});
    }
    return _enabled;
  }

  function toggle() {
    const next = setEnabled(!_enabled, { syncServer: true });
    if (next) {
      unlockOnGesture();
      play('star');
    }
    return next;
  }

  async function syncFromServer() {
    if (typeof fetch !== 'function') return _enabled;
    try {
      const res = await fetch('/api/primary/preferences', {
        method: 'GET',
        headers: getAuthHeaders(),
        credentials: 'include'
      });
      if (!res.ok) return _enabled;
      const data = await res.json();
      if (data && data.success && typeof data.preferences?.soundEffectsEnabled === 'boolean') {
        setEnabled(data.preferences.soundEffectsEnabled, { syncServer: false });
      }
    } catch (_e) {}
    return _enabled;
  }

  function getSpeakerSvg(on, size) {
    const s = Number(size) || 16;
    if (on) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    }
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
  }

  function renderToggleButton(opts) {
    const o = opts || {};
    const on = isEnabled();
    const compact = Boolean(o.compact);
    const idAttr = o.id ? `id="${o.id}"` : '';
    const cls = on
      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-200 hover:bg-teal-100'
      : 'bg-surface-100 dark:bg-surface-800 border-surface-300 dark:border-surface-700 text-surface-500 dark:text-surface-400 hover:bg-surface-200';
    return `
      <button type="button" ${idAttr}
        data-sfx-toggle="1"
        data-sfx-state="${on ? 'on' : 'off'}"
        aria-pressed="${on ? 'true' : 'false'}"
        aria-label="${on ? 'Turn sound effects off' : 'Turn sound effects on'}"
        title="Toggle non-verbal sound effects"
        onclick="MyroSoundFX.toggle()"
        class="inline-flex items-center gap-1.5 ${compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'} rounded-xl border font-extrabold transition ${cls}">
        <span data-sfx-icon="1">${getSpeakerSvg(on, compact ? 14 : 16)}</span>
        <span data-sfx-label="1">${on ? 'Sound: On' : 'Sound: Off'}</span>
      </button>
    `;
  }

  global.MyroSoundFX = {
    isEnabled,
    setEnabled,
    toggle,
    syncFromServer,
    play,
    playCorrect: () => play('correct'),
    playIncorrect: () => play('incorrect'),
    playStar: () => play('star'),
    playBadge: () => play('badge'),
    playComplete: () => play('complete'),
    playLevelUp: () => play('levelUp'),
    playSnap: () => play('snap'),
    renderToggleButton,
    onChange: (fn) => { if (typeof fn === 'function') _listeners.add(fn); },
    getDiagnostics: () => ({
      enabled: _enabled,
      unlocked: _unlocked,
      preloadedCategories: _buffers ? Object.keys(_buffers) : [],
      variationCounts: { correct: 4, incorrect: 2, star: 3, badge: 2, complete: 1, levelUp: 1, snap: 1 },
      variantsPlayed: { ..._variantsPlayed },
      playCounts: { ..._playCounts },
      lastPlayed: _lastPlayed,
      errors: [..._errors],
      hasVoiceover: false,
      usesSpeechSynthesis: false
    })
  };
})(typeof window !== 'undefined' ? window : globalThis);

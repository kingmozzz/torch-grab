const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'app.html');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Update Flashcard HTML in app.html
const oldAppFcHtml = `              <!-- Interactive 3D Flip Card -->
              <div class="perspective-1000 w-full min-h-[300px] cursor-pointer" onclick="flipCurrentCard()">
                <div id="flashcard-card-inner" class="relative w-full min-h-[300px] rounded-2xl p-8 border border-surface-200/90 dark:border-surface-800 shadow-card bg-white dark:bg-surface-900 transition-transform duration-500 transform-style-3d flex flex-col justify-between">
                  
                  <div id="flashcard-content" class="space-y-4">
                    <!-- Injected via renderFlashcard() -->
                  </div>

                  <div class="pt-4 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs text-surface-400">
                    <span class="flex items-center gap-1.5">
                      <i data-lucide="help-circle" class="w-3.5 h-3.5"></i>
                      <span>Click card or button below to flip</span>
                    </span>
                    <span id="flashcard-side-tag" class="font-bold text-purple-600 uppercase text-[10px] tracking-wider font-bold">FRONT • QUESTION</span>
                  </div>

                </div>
              </div>

              <!-- Action Controls -->
              <div class="flex items-center justify-between gap-4">
                <button onclick="markFlashcardLearning()" class="flex-1 py-3 px-4 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors">
                  <i data-lucide="rotate-ccw" class="w-4 h-4 text-amber-500"></i>
                  <span>Still Learning (Keep in Deck)</span>
                </button>

                <button onclick="flipCurrentCard()" class="py-3 px-5 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                  <span>Flip Card</span>
                </button>

                <button onclick="markFlashcardMastered()" class="flex-1 py-3 px-4 rounded-xl bg-accent-emerald hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors">
                  <i data-lucide="check" class="w-4 h-4"></i>
                  <span>Mastered (+10 XP)</span>
                </button>
              </div>`;

const newAppFcHtml = `              <!-- Interactive 3D Flip Card with Separate Front and Back Faces & Zero Mirrored Text -->
              <div class="perspective-1000 w-full min-h-[320px] cursor-pointer" onclick="flipCurrentCard()" title="Click or press Space to flip">
                <div id="flashcard-card-inner" class="flashcard-inner relative w-full min-h-[320px] rounded-2xl shadow-card transition-transform duration-500 transform-style-3d">
                  
                  <!-- Front Face -->
                  <div id="flashcard-front-face" class="flashcard-front backface-hidden absolute inset-0 rounded-2xl p-8 border border-surface-200/90 dark:border-surface-800 bg-white dark:bg-surface-900 flex flex-col justify-between">
                    <div id="flashcard-front-content" class="space-y-4">
                      <!-- Injected via renderFlashcard() -->
                    </div>

                    <div class="pt-4 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs text-surface-400">
                      <span class="flex items-center gap-1.5">
                        <i data-lucide="help-circle" class="w-3.5 h-3.5"></i>
                        <span>Click card or press Space to flip ↷</span>
                      </span>
                      <span id="flashcard-front-side-tag" class="font-bold text-purple-600 uppercase text-[10px] tracking-wider font-bold">FRONT • QUESTION</span>
                    </div>
                  </div>

                  <!-- Back Face -->
                  <div id="flashcard-back-face" class="flashcard-back backface-hidden absolute inset-0 rounded-2xl p-8 border-2 border-emerald-500 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-surface-900 dark:to-surface-950 flex flex-col justify-between">
                    <div id="flashcard-back-content" class="space-y-4">
                      <!-- Injected via renderFlashcard() -->
                    </div>

                    <div class="pt-4 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs text-surface-400">
                      <span class="flex items-center gap-1.5">
                        <i data-lucide="help-circle" class="w-3.5 h-3.5"></i>
                        <span>Click card or press Space to flip ↶</span>
                      </span>
                      <span id="flashcard-back-side-tag" class="font-bold text-emerald-600 uppercase text-[10px] tracking-wider font-bold">BACK • FORMULA & EXAM TIP</span>
                    </div>
                  </div>

                </div>
              </div>

              <!-- Deck Action Controls with Prev, Next & Shuffling -->
              <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
                <button onclick="prevFlashcard()" id="fc-app-prev" class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center justify-center gap-1.5">
                  <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                  <span>Previous</span>
                </button>

                <div class="flex items-center gap-2 w-full sm:w-auto justify-center">
                  <button onclick="shuffleFlashcards()" class="px-3 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center gap-1" title="Shuffle Deck">
                    <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
                    <span>Shuffle</span>
                  </button>
                  <button onclick="markFlashcardLearning()" class="px-4 py-2.5 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors">
                    <i data-lucide="rotate-ccw" class="w-4 h-4 text-amber-500"></i>
                    <span>Still Learning</span>
                  </button>
                  <button onclick="markFlashcardMastered()" class="px-5 py-2.5 rounded-xl bg-accent-emerald hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors">
                    <i data-lucide="check" class="w-4 h-4"></i>
                    <span>Mastered (+10 XP)</span>
                  </button>
                </div>

                <button onclick="nextFlashcard()" id="fc-app-next" class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center justify-center gap-1.5">
                  <span>Next</span>
                  <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                </button>
              </div>`;

content = content.replace(oldAppFcHtml, newAppFcHtml);

// 2. Update Flashcard Controller JS in app.html
const oldAppFcJs = `    // Flashcards Controller
    function renderFlashcard() {
      const card = AppState.flashcards[AppState.flashcardIndex];
      const contentEl = document.getElementById('flashcard-content');
      const sideTag = document.getElementById('flashcard-side-tag');
      const progressLabel = document.getElementById('fc-progress-label');
      const masteredCount = document.getElementById('fc-mastered-count');

      if (progressLabel) progressLabel.innerText = \`Card \${AppState.flashcardIndex + 1} of \${AppState.flashcards.length}\`;
      if (masteredCount) masteredCount.innerText = AppState.masteredFlashcards.size;

      if (!card || !contentEl) return;

      if (!AppState.isFlashcardFlipped) {
        if (sideTag) sideTag.innerText = "FRONT • QUESTION";
        contentEl.innerHTML = \`
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono font-bold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded">\${card.subject}</span>
              <span class="text-xs text-surface-400">\${card.spec}</span>
            </div>
            <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white leading-relaxed">
              \${card.front}
            </h3>
          </div>
        \`;
      } else {
        if (sideTag) sideTag.innerText = "BACK • FORMULA & EXAM TIP";
        contentEl.innerHTML = \`
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono font-bold bg-accent-emerald/20 text-accent-emerald px-2 py-0.5 rounded">\${card.subject} SOLUTION</span>
            </div>
            <div class="text-xs sm:text-sm text-surface-800 dark:text-surface-200 leading-relaxed whitespace-pre-line font-medium bg-surface-50 dark:bg-surface-950 p-4 rounded-xl border border-surface-200 dark:border-surface-800">
              \${card.back}
            </div>
          </div>
        \`;
      }

      lucide.createIcons();
    }

    function flipCurrentCard() {
      AppState.isFlashcardFlipped = !AppState.isFlashcardFlipped;
      renderFlashcard();
    }

    function markFlashcardMastered() {
      const card = AppState.flashcards[AppState.flashcardIndex];
      const oldXp = AppState.userPoints;
      let pointsAwarded = 0;

      if (card && !AppState.claimedFlashcards.has(card.id)) {
        AppState.claimedFlashcards.add(card.id);
        pointsAwarded = 10;
        AppState.userPoints += pointsAwarded;
        checkLevelUp(oldXp, AppState.userPoints);
      }

      AppState.masteredFlashcards.add(AppState.flashcardIndex);
      updatePointsDisplays();

      const globalXp = document.getElementById('global-xp-display');
      if (globalXp && pointsAwarded > 0) MotionEngine.animateCount(globalXp, oldXp, AppState.userPoints, 800, ' XP');

      // Recalculate progress
      calculateOverallProgress();
      saveUserState();

      AppState.isFlashcardFlipped = false;
      AppState.flashcardIndex = (AppState.flashcardIndex + 1) % AppState.flashcards.length;
      renderFlashcard();
    }

    function markFlashcardLearning() {
      AppState.isFlashcardFlipped = false;
      AppState.flashcardIndex = (AppState.flashcardIndex + 1) % AppState.flashcards.length;
      renderFlashcard();
    }`;

const newAppFcJs = `    // Flashcards Controller with True 3D Dual-Face Orientation
    function renderFlashcard() {
      if (!AppState.flashcards || AppState.flashcards.length === 0) return;
      const totalCards = AppState.flashcards.length;
      const normalizedIdx = ((AppState.flashcardIndex % totalCards) + totalCards) % totalCards;
      AppState.flashcardIndex = normalizedIdx;
      const card = AppState.flashcards[normalizedIdx];

      const frontContent = document.getElementById('flashcard-front-content');
      const backContent = document.getElementById('flashcard-back-content');
      const cardInner = document.getElementById('flashcard-card-inner');
      const progressLabel = document.getElementById('fc-progress-label');
      const masteredCount = document.getElementById('fc-mastered-count');

      if (cardInner) {
        if (!AppState.isFlashcardFlipped) {
          cardInner.classList.remove('flashcard-flipped');
        } else {
          cardInner.classList.add('flashcard-flipped');
        }
      }

      if (progressLabel) progressLabel.innerText = \`Card \${normalizedIdx + 1} of \${totalCards}\`;
      if (masteredCount) masteredCount.innerText = AppState.masteredFlashcards ? AppState.masteredFlashcards.size : 0;

      if (!card) return;

      if (frontContent) {
        frontContent.innerHTML = \`
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono font-bold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2.5 py-0.5 rounded-full">\${card.subject}</span>
              <span class="text-xs text-surface-400">\${card.spec || 'Core Specification'}</span>
            </div>
            <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white leading-relaxed">
              \${card.front}
            </h3>
          </div>
        \`;
      }

      if (backContent) {
        backContent.innerHTML = \`
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono font-bold bg-accent-emerald/20 text-accent-emerald px-2.5 py-0.5 rounded-full">\${card.subject} SOLUTION</span>
            </div>
            <div class="text-xs sm:text-sm text-surface-800 dark:text-surface-200 leading-relaxed whitespace-pre-line font-medium bg-white/80 dark:bg-surface-950 p-4 rounded-xl border border-surface-200 dark:border-surface-800">
              \${card.back}
            </div>
          </div>
        \`;
      }

      if (window.lucide) lucide.createIcons();
    }

    function flipCurrentCard() {
      AppState.isFlashcardFlipped = !AppState.isFlashcardFlipped;
      const cardInner = document.getElementById('flashcard-card-inner');
      if (cardInner) {
        cardInner.classList.toggle('flashcard-flipped', AppState.isFlashcardFlipped);
      }
    }

    function nextFlashcard() {
      AppState.isFlashcardFlipped = false;
      AppState.flashcardIndex = (AppState.flashcardIndex + 1) % AppState.flashcards.length;
      renderFlashcard();
    }

    function prevFlashcard() {
      AppState.isFlashcardFlipped = false;
      AppState.flashcardIndex = (AppState.flashcardIndex - 1 + AppState.flashcards.length) % AppState.flashcards.length;
      renderFlashcard();
    }

    function shuffleFlashcards() {
      if (!AppState.flashcards || AppState.flashcards.length <= 1) return;
      for (let i = AppState.flashcards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [AppState.flashcards[i], AppState.flashcards[j]] = [AppState.flashcards[j], AppState.flashcards[i]];
      }
      AppState.isFlashcardFlipped = false;
      AppState.flashcardIndex = 0;
      renderFlashcard();
    }

    async function markFlashcardMastered() {
      const card = AppState.flashcards[AppState.flashcardIndex];
      const oldXp = AppState.userPoints;
      let pointsAwarded = 0;

      if (card && !AppState.claimedFlashcards.has(card.id)) {
        AppState.claimedFlashcards.add(card.id);
        pointsAwarded = 10;
        AppState.userPoints += pointsAwarded;
        checkLevelUp(oldXp, AppState.userPoints);

        // Sync to server backend
        try {
          await fetch('/api/revision/submit-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionId: 'fc-master-' + card.id,
              totalQuestions: 1,
              correctCount: 1,
              durationSeconds: 15,
              subjectKey: card.subject?.toLowerCase() || 'maths'
            })
          });
        } catch (e) {
          console.warn('Flashcard server sync warning:', e);
        }
      }

      if (!AppState.masteredFlashcards) AppState.masteredFlashcards = new Set();
      AppState.masteredFlashcards.add(AppState.flashcardIndex);
      updatePointsDisplays();

      const globalXp = document.getElementById('global-xp-display');
      if (globalXp && pointsAwarded > 0) MotionEngine.animateCount(globalXp, oldXp, AppState.userPoints, 800, ' XP');

      calculateOverallProgress();
      saveUserState();

      nextFlashcard();
    }

    function markFlashcardLearning() {
      nextFlashcard();
    }

    // Keyboard navigation for student flashcards
    window.addEventListener('keydown', (e) => {
      const fcMode = document.getElementById('revision-mode-flashcards');
      if (fcMode && !fcMode.classList.contains('hidden') && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          flipCurrentCard();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextFlashcard();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevFlashcard();
        }
      }
    });`;

content = content.replace(oldAppFcJs, newAppFcJs);

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated app.html 3D flashcards markup and controllers!');

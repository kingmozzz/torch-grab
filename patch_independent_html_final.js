const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'independent.html');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Update Flashcard HTML in subview-flashcards
const oldFcSection = `<!-- Subtab 3: Flashcards (3D Flip & Spaced Repetition) -->
          <div id="subview-flashcards" class="hidden space-y-5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-surface-500" id="flashcard-deck-counter">Card 1 of 6</span>
              <button onclick="openCreateFlashcardModal()" class="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1">
                <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
                <span>Add Custom Card</span>
              </button>
            </div>

            <!-- 3D Flashcard Container -->
            <div class="max-w-xl mx-auto perspective-1000">
              <div id="flashcard-card-element" class="flashcard-inner relative w-full h-72 rounded-2xl cursor-pointer shadow-card border border-surface-200 dark:border-surface-800" onclick="flipFlashcard()">
                <!-- Front -->
                <div class="flashcard-front absolute inset-0 rounded-2xl bg-white dark:bg-surface-900 p-6 flex flex-col justify-between">
                  <div class="flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700" id="fc-subject-tag">Mathematics</span>
                    <span class="text-[11px] text-surface-400">Click to flip ↷</span>
                  </div>
                  <div class="text-center px-4">
                    <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white" id="fc-front-prompt">
                      How do you eliminate fractional coefficients in a linear equation like \\frac{x}{3} + \\frac{x}{4} = 7?
                    </h3>
                  </div>
                  <div class="text-center text-[11px] text-surface-400">
                    Topic: Linear Equations in One Unknown
                  </div>
                </div>

                <!-- Back -->
                <div class="flashcard-back absolute inset-0 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950 dark:to-surface-900 p-6 flex flex-col justify-between border-2 border-teal-500">
                  <div class="flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-600 text-white">Answer & Explanation</span>
                    <span class="text-[11px] text-surface-400">Click to flip ↶</span>
                  </div>
                  <div class="text-center px-4">
                    <p class="text-sm font-semibold text-surface-900 dark:text-white" id="fc-back-answer">
                      Multiply every term on both sides of the equation by the Lowest Common Multiple (LCM) of the denominators (in this case, LCM(3, 4) = 12).
                    </p>
                  </div>
                  <div class="text-center text-[11px] text-teal-700 dark:text-teal-300 font-mono font-bold">
                    Result: 4x + 3x = 84 &rarr; 7x = 84 &rarr; x = 12
                  </div>
                </div>
              </div>
            </div>

            <!-- Recall Rating Buttons -->
            <div class="flex items-center justify-center gap-3 pt-2">
              <button onclick="handleFlashcardReview(false)" class="px-4 py-2 rounded-xl bg-surface-100 hover:bg-rose-50 text-surface-700 hover:text-rose-600 border border-surface-200 text-xs font-bold transition flex items-center gap-1.5">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span>Review Tomorrow</span>
              </button>
              <button onclick="handleFlashcardReview(true)" class="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5">
                <i data-lucide="check" class="w-3.5 h-3.5"></i>
                <span>I Know This (+10 XP)</span>
              </button>
            </div>
          </div>`;

const newFcSection = `<!-- Subtab 3: Flashcards (3D Flip & Spaced Repetition) -->
          <div id="subview-flashcards" class="hidden space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <span class="text-xs font-bold text-surface-500" id="flashcard-deck-counter">Card 1 of 6</span>
                <span id="fc-repetition-badge" class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200">Box 1 • Spaced Retention</span>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="shuffleFlashcards()" class="px-2.5 py-1 rounded-lg border border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center gap-1" title="Shuffle Deck">
                  <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
                  <span>Shuffle</span>
                </button>
                <button onclick="restartFlashcards()" class="px-2.5 py-1 rounded-lg border border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center gap-1" title="Restart Deck">
                  <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                  <span>Restart</span>
                </button>
                <button onclick="openCreateFlashcardModal()" class="px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition">
                  <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
                  <span>Add Card</span>
                </button>
              </div>
            </div>

            <!-- 3D Flashcard Container with Preserved Orientation & Backface-Hidden -->
            <div class="max-w-xl mx-auto perspective-1000">
              <div id="flashcard-card-element" class="flashcard-inner relative w-full h-80 rounded-2xl cursor-pointer shadow-card border border-surface-200 dark:border-surface-800" onclick="flipFlashcard()" title="Click or press Space to flip">
                <!-- Front Face -->
                <div class="flashcard-front backface-hidden absolute inset-0 rounded-2xl bg-white dark:bg-surface-900 p-6 flex flex-col justify-between">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200/60" id="fc-subject-tag">Mathematics</span>
                    <span class="text-[11px] text-surface-400 font-medium">Click or press Space to flip ↷</span>
                  </div>
                  <div class="text-center px-4 py-2">
                    <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white leading-relaxed" id="fc-front-prompt">
                      How do you eliminate fractional coefficients in a linear equation like \\frac{x}{3} + \\frac{x}{4} = 7?
                    </h3>
                  </div>
                  <div class="flex items-center justify-between pt-3 border-t border-surface-100 dark:border-surface-800 text-[11px] text-surface-400">
                    <span id="fc-topic-label">Topic: Linear Equations in One Unknown</span>
                    <span class="font-bold text-purple-600 uppercase text-[10px] tracking-wider">FRONT • QUESTION</span>
                  </div>
                </div>

                <!-- Back Face -->
                <div class="flashcard-back backface-hidden absolute inset-0 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950 dark:to-surface-900 p-6 flex flex-col justify-between border-2 border-teal-500">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-600 text-white font-bold">Answer & Key Principle</span>
                    <span class="text-[11px] text-surface-400 font-medium">Click or press Space to flip ↶</span>
                  </div>
                  <div class="text-center px-4 py-2">
                    <p class="text-xs sm:text-sm font-semibold text-surface-900 dark:text-white leading-relaxed" id="fc-back-answer">
                      Multiply every term on both sides of the equation by the Lowest Common Multiple (LCM) of the denominators (in this case, LCM(3, 4) = 12).
                    </p>
                  </div>
                  <div class="flex items-center justify-between pt-3 border-t border-teal-200 dark:border-teal-800 text-[11px] text-teal-800 dark:text-teal-200">
                    <span class="font-mono font-bold" id="fc-back-example">4x + 3x = 84 &rarr; 7x = 84 &rarr; x = 12</span>
                    <span class="font-bold text-teal-600 uppercase text-[10px] tracking-wider">BACK • SOLUTION</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Deck Navigation & Spaced Recall Rating Controls -->
            <div class="max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button onclick="navigateFlashcard(-1)" id="fc-prev-btn" class="w-full sm:w-auto px-3.5 py-2 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center justify-center gap-1.5">
                <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                <span>Previous</span>
              </button>

              <div class="flex items-center gap-2 w-full sm:w-auto justify-center">
                <button onclick="handleFlashcardReview('again')" class="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-surface-100 hover:bg-rose-50 text-surface-700 hover:text-rose-600 border border-surface-200 text-xs font-bold transition flex items-center justify-center gap-1.5" title="Review Tomorrow">
                  <i data-lucide="rotate-ccw" class="w-3.5 h-3.5 text-rose-500"></i>
                  <span>Again</span>
                </button>
                <button onclick="handleFlashcardReview('hard')" class="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition flex items-center justify-center gap-1.5" title="Partially understood (+5 XP)">
                  <span>Hard (+5 XP)</span>
                </button>
                <button onclick="handleFlashcardReview('know')" class="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5" title="Mastered (+10 XP)">
                  <i data-lucide="check" class="w-3.5 h-3.5"></i>
                  <span>Mastered (+10 XP)</span>
                </button>
              </div>

              <button onclick="navigateFlashcard(1)" id="fc-next-btn" class="w-full sm:w-auto px-3.5 py-2 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 transition flex items-center justify-center gap-1.5">
                <span>Next</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>`;

if (content.includes(oldFcSection)) {
  content = content.replace(oldFcSection, newFcSection);
}

// 2. Add New Modals (Custom Flashcard modal, Session Summary modal, Edit Task modal, Exam Simulator modal)
const modalsToAdd = `
  <!-- Custom Flashcard Creator / Editor Modal -->
  <div id="modal-custom-flashcard" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-surface-200 dark:border-surface-800 animate-popIn">
      <div class="flex items-center justify-between pb-3 border-b border-surface-100 dark:border-surface-800">
        <h3 class="text-base font-extrabold text-surface-900 dark:text-white" id="mcf-title">Create Custom Flashcard</h3>
        <button onclick="closeModal('modal-custom-flashcard')" class="p-1 rounded-lg hover:bg-surface-100">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="space-y-3 text-xs">
        <div>
          <label class="block font-bold mb-1">Subject</label>
          <select id="mcf-subject" class="w-full p-2.5 rounded-xl border border-surface-200 bg-surface-50 dark:bg-surface-950">
            <option value="Mathematics">Mathematics</option>
            <option value="Integrated Science">Integrated Science</option>
            <option value="Agriculture & Nutrition">Agriculture & Nutrition</option>
            <option value="Pre-Technical Studies">Pre-Technical Studies</option>
            <option value="Social Studies & Citizenship">Social Studies & Citizenship</option>
            <option value="Kiswahili">Kiswahili</option>
            <option value="Practical Career Skills">Practical Career Skills</option>
          </select>
        </div>
        <div>
          <label class="block font-bold mb-1">Topic / Competency</label>
          <input type="text" id="mcf-topic" placeholder="e.g. Linear Equations with LCM" class="w-full p-2.5 rounded-xl border border-surface-200 bg-surface-50 dark:bg-surface-950" />
        </div>
        <div>
          <label class="block font-bold mb-1">Front: Question / Prompt</label>
          <textarea id="mcf-front" rows="3" placeholder="Enter the stimulus question, theorem, or term to recall..." class="w-full p-2.5 rounded-xl border border-surface-200 bg-surface-50 dark:bg-surface-950"></textarea>
        </div>
        <div>
          <label class="block font-bold mb-1">Back: Answer & Key Explanation</label>
          <textarea id="mcf-back" rows="3" placeholder="Enter the verified answer, formula, or concise explanation..." class="w-full p-2.5 rounded-xl border border-surface-200 bg-surface-50 dark:bg-surface-950"></textarea>
        </div>
      </div>
      <div class="flex items-center justify-end gap-2 pt-2">
        <button onclick="closeModal('modal-custom-flashcard')" class="px-4 py-2 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-700 font-bold text-xs transition">
          Cancel
        </button>
        <button onclick="saveCustomFlashcard()" class="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition">
          Save Card to Deck
        </button>
      </div>
    </div>
  </div>

  <!-- End of Revision Session Summary Modal -->
  <div id="modal-session-summary" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-surface-200 dark:border-surface-800 animate-popIn">
      <div class="text-center space-y-2">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-teal-50 dark:bg-teal-950/80 text-teal-600 flex items-center justify-center shadow-xs">
          <i data-lucide="award" class="w-8 h-8"></i>
        </div>
        <h3 class="text-lg font-extrabold text-surface-900 dark:text-white" id="mss-title">Revision Session Completed!</h3>
        <p class="text-xs text-surface-500" id="mss-subtitle">Great job! Here is your verified performance summary.</p>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-2 gap-3 text-center">
        <div class="p-3 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <span class="text-[10px] font-bold text-surface-400 uppercase">Accuracy</span>
          <div class="text-xl font-extrabold text-surface-900 dark:text-white" id="mss-accuracy">80%</div>
          <span class="text-[10px] text-surface-500" id="mss-counts">4 of 5 correct</span>
        </div>
        <div class="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40">
          <span class="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase">XP Awarded</span>
          <div class="text-xl font-extrabold text-amber-600 dark:text-amber-300 font-mono" id="mss-xp">+80 XP</div>
          <span class="text-[10px] text-amber-700" id="mss-xp-note">Verified progress</span>
        </div>
        <div class="p-3 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <span class="text-[10px] font-bold text-surface-400 uppercase">Active Study Time</span>
          <div class="text-base font-extrabold text-surface-900 dark:text-white" id="mss-time">12 mins</div>
          <span class="text-[10px] text-surface-500">Logged to streak</span>
        </div>
        <div class="p-3 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <span class="text-[10px] font-bold text-surface-400 uppercase">Mistakes Logged</span>
          <div class="text-base font-extrabold text-rose-600" id="mss-mistakes">1</div>
          <span class="text-[10px] text-surface-500">Saved for retake</span>
        </div>
      </div>

      <!-- Weak Topics List -->
      <div id="mss-weak-container" class="space-y-1.5 text-xs">
        <span class="font-bold text-surface-700 dark:text-surface-300">Topics to Review:</span>
        <div id="mss-weak-list" class="space-y-1 text-surface-600 dark:text-surface-400">
          <!-- Weak topics list -->
        </div>
      </div>

      <div class="flex items-center gap-2 pt-2">
        <button onclick="closeModal('modal-session-summary')" class="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition">
          Return to Revision Centre
        </button>
      </div>
    </div>
  </div>

  <!-- Interactive Mock Exam Paper Simulator Modal -->
  <div id="modal-exam-simulator" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-surface-200 dark:border-surface-800 animate-popIn max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between pb-3 border-b border-surface-100 dark:border-surface-800">
        <div>
          <h3 class="text-base font-extrabold text-surface-900 dark:text-white" id="mes-paper-title">CBC Junior Secondary Exam Simulator</h3>
          <span class="text-xs text-surface-400" id="mes-paper-meta">Paper 1 • 25 Minutes • 5 Questions</span>
        </div>
        <div class="flex items-center gap-2 px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-mono font-bold text-xs border border-purple-200">
          <i data-lucide="timer" class="w-3.5 h-3.5"></i>
          <span id="mes-timer-display">25:00</span>
        </div>
      </div>

      <div id="mes-questions-container" class="space-y-4 text-xs">
        <!-- Rendered exam questions with mark rubric -->
      </div>

      <div class="flex items-center justify-between pt-3 border-t border-surface-100 dark:border-surface-800">
        <button onclick="closeModal('modal-exam-simulator')" class="px-4 py-2 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-700 font-bold text-xs transition">
          Exit Exam
        </button>
        <button onclick="submitExamPaper()" class="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition">
          Submit Paper for Marking
        </button>
      </div>
    </div>
  </div>
`;

if (!content.includes('modal-custom-flashcard')) {
  content = content.replace(
    '<div id="level-up-toast"',
    modalsToAdd + '\n  <div id="level-up-toast"'
  );
}

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated independent.html flashcard UI and modals!');

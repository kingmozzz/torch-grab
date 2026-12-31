const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'independent.html');
let content = fs.readFileSync(targetFile, 'utf8');

const targetSnippet = `    function launchExamSession(paperId) {
      alert('CBC Mock Exam initiated: Timer started and mark rubric active for ' + paperId + '.');
      switchRevisionTab('practice');
    }

    // 9. Flashcards 3D Flip & Recall Controller
    function renderActiveFlashcard(idx) {
      if (!AppState.flashcards || AppState.flashcards.length === 0) return;
      const card = AppState.flashcards[idx % AppState.flashcards.length];
      AppState.currentFlashcardIndex = idx;

      const cardElem = document.getElementById('flashcard-card-element');
      cardElem.classList.remove('flashcard-flipped');

      document.getElementById('flashcard-deck-counter').innerText = \`Card \${idx + 1} of \${AppState.flashcards.length}\`;
      document.getElementById('fc-subject-tag').innerText = card.subject || 'Mathematics';
      document.getElementById('fc-front-prompt').innerText = card.front;
      document.getElementById('fc-back-answer').innerText = card.back;
    }

    function flipFlashcard() {
      const cardElem = document.getElementById('flashcard-card-element');
      cardElem.classList.toggle('flashcard-flipped');
    }

    async function handleFlashcardReview(known) {
      const card = AppState.flashcards[AppState.currentFlashcardIndex];
      if (!card) return;

      try {
        const res = await fetch('/api/independent/flashcards/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ flashcardId: card.id, recalledCorrectly: known })
        });
        const data = await res.json();
        if (known) {
          triggerLevelUpToast('Spaced Repetition Mastered', '+10 XP');
        }
        renderActiveFlashcard(AppState.currentFlashcardIndex + 1);
        refreshOverview();
      } catch (e) {
        console.error(e);
      }
    }`;

const upgradedSnippet = `    // Exam Simulator Engine
    let activeExamTimer = null;
    let examSecondsRemaining = 1500; // 25 mins
    let activeExamPaper = null;

    function launchExamSession(paperId) {
      const titleEl = document.getElementById('mes-paper-title');
      const metaEl = document.getElementById('mes-paper-meta');
      const questionsContainer = document.getElementById('mes-questions-container');

      let paperTitle = 'Mathematics Paper 1 — Algebra & Commercial Arithmetic';
      let subject = 'maths';
      if (paperId === 'sci-p1') {
        paperTitle = 'Integrated Science — Circuits, Cells & Chemistry';
        subject = 'science';
      } else if (paperId === 'agri-p1') {
        paperTitle = 'Agriculture & Nutrition — Soil Conservation & Crops';
        subject = 'agriculture';
      }

      if (titleEl) titleEl.innerText = paperTitle;
      if (metaEl) metaEl.innerText = 'KICD Grade 8 Assessment Standard • 25 Minutes • 5 Questions';

      // Pick 5 relevant questions
      let questions = (AppState.questions || []).filter(q => q.subjectId === subject || q.subject?.toLowerCase().includes(subject));
      if (questions.length < 5) questions = AppState.questions || [];
      activeExamPaper = questions.slice(0, 5);

      if (questionsContainer) {
        questionsContainer.innerHTML = activeExamPaper.map((q, idx) => \`
          <div class="p-4 rounded-2xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 space-y-3">
            <div class="flex items-center justify-between">
              <span class="font-bold text-teal-700">Question \${idx + 1} of 5</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-50 text-purple-700 font-bold">\${q.marks || 4} Marks</span>
            </div>
            <p class="font-bold text-surface-900 dark:text-white leading-relaxed">\${q.prompt}</p>
            <div class="space-y-1.5">
              \${(q.options && q.options.length > 0) ? q.options.map((opt, oi) => \`
                <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 cursor-pointer hover:border-teal-400 transition">
                  <input type="radio" name="exam_q_\${idx}" value="\${oi}" class="text-teal-600" />
                  <span>\${opt}</span>
                </label>
              \`).join('') : \`
                <input type="text" id="exam_ans_\${idx}" placeholder="Enter computed numerical or short answer..." class="w-full p-2.5 rounded-xl border border-surface-200 bg-white dark:bg-surface-900 font-mono text-xs" />
              \`}
            </div>
          </div>
        \`).join('');
      }

      // Start Countdown
      examSecondsRemaining = 1500;
      clearInterval(activeExamTimer);
      activeExamTimer = setInterval(() => {
        examSecondsRemaining--;
        if (examSecondsRemaining <= 0) {
          clearInterval(activeExamTimer);
          submitExamPaper();
          return;
        }
        const m = Math.floor(examSecondsRemaining / 60);
        const s = examSecondsRemaining % 60;
        const timeDisplay = document.getElementById('mes-timer-display');
        if (timeDisplay) timeDisplay.innerText = \`\${m < 10 ? '0' : ''}\${m}:\${s < 10 ? '0' : ''}\${s}\`;
      }, 1000);

      openModal('modal-exam-simulator');
      if (window.lucide) window.lucide.createIcons();
    }

    async function submitExamPaper() {
      clearInterval(activeExamTimer);
      closeModal('modal-exam-simulator');

      if (!activeExamPaper || activeExamPaper.length === 0) return;

      let correctCount = 0;
      const totalQ = activeExamPaper.length;
      const mistakesFound = [];

      activeExamPaper.forEach((q, idx) => {
        let isCorrect = false;
        let submitted = '';
        if (q.options && q.options.length > 0) {
          const sel = document.querySelector(\`input[name="exam_q_\${idx}"]:checked\`);
          if (sel) {
            const selIdx = parseInt(sel.value, 10);
            isCorrect = (selIdx === q.correctIndex);
            submitted = q.options[selIdx];
          }
        } else {
          const inp = document.getElementById(\`exam_ans_\${idx}\`);
          if (inp && inp.value.trim()) {
            submitted = inp.value.trim().toLowerCase();
            isCorrect = q.acceptedAnswers ? q.acceptedAnswers.some(a => a.toLowerCase() === submitted) : (q.correctAnswer && submitted === q.correctAnswer.toLowerCase());
          }
        }

        if (isCorrect) {
          correctCount++;
        } else {
          mistakesFound.push(q.topicTitle || q.subject || 'Core Topic');
        }
      });

      const accuracy = Math.round((correctCount / totalQ) * 100);
      const earnedXp = correctCount * 20;

      // Submit verified session to server
      try {
        await fetch('/api/revision/submit-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: 'exam-' + Date.now(),
            totalQuestions: totalQ,
            correctCount,
            durationSeconds: 1500 - examSecondsRemaining,
            subjectKey: activeExamPaper[0]?.subjectId || 'maths'
          })
        });
      } catch (e) {
        console.warn(e);
      }

      // Display Session Summary Modal
      document.getElementById('mss-title').innerText = 'CBC Mock Exam Completed!';
      document.getElementById('mss-subtitle').innerText = \`Scored \${correctCount} of \${totalQ} correct in exam environment.\`;
      document.getElementById('mss-accuracy').innerText = accuracy + '%';
      document.getElementById('mss-counts').innerText = \`\${correctCount} of \${totalQ} correct\`;
      document.getElementById('mss-xp').innerText = '+' + earnedXp + ' XP';
      document.getElementById('mss-time').innerText = Math.max(1, Math.round((1500 - examSecondsRemaining) / 60)) + ' mins';
      document.getElementById('mss-mistakes').innerText = totalQ - correctCount;

      const weakList = document.getElementById('mss-weak-list');
      if (weakList) {
        if (mistakesFound.length === 0) {
          weakList.innerHTML = '<span class="text-teal-600 font-bold">✓ Exceeding Expectations (EE) — All questions answered correctly!</span>';
        } else {
          weakList.innerHTML = [...new Set(mistakesFound)].map(m => \`<div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>\${m}</span></div>\`).join('');
        }
      }

      openModal('modal-session-summary');
      refreshOverview();
    }

    // 9. Flashcards 3D Flip & Recall Controller
    function renderActiveFlashcard(idx) {
      if (!AppState.flashcards || AppState.flashcards.length === 0) {
        const counter = document.getElementById('flashcard-deck-counter');
        if (counter) counter.innerText = '0 Cards in Deck';
        const promptEl = document.getElementById('fc-front-prompt');
        if (promptEl) promptEl.innerText = 'No flashcards in deck. Click "Add Card" or use AI Tutor to create your first card!';
        const ansEl = document.getElementById('fc-back-answer');
        if (ansEl) ansEl.innerText = 'Custom cards and spaced repetition reviews will appear here.';
        return;
      }

      const totalCards = AppState.flashcards.length;
      const normalizedIdx = ((idx % totalCards) + totalCards) % totalCards;
      AppState.currentFlashcardIndex = normalizedIdx;
      const card = AppState.flashcards[normalizedIdx];

      const cardElem = document.getElementById('flashcard-card-element');
      if (cardElem) cardElem.classList.remove('flashcard-flipped');

      const counter = document.getElementById('flashcard-deck-counter');
      if (counter) counter.innerText = \`Card \${normalizedIdx + 1} of \${totalCards}\`;

      const subTag = document.getElementById('fc-subject-tag');
      if (subTag) subTag.innerText = card.subject || 'Mathematics';

      const frontPrompt = document.getElementById('fc-front-prompt');
      if (frontPrompt) frontPrompt.innerText = card.front;

      const backAns = document.getElementById('fc-back-answer');
      if (backAns) backAns.innerText = card.back;

      const topicLabel = document.getElementById('fc-topic-label');
      if (topicLabel) topicLabel.innerText = 'Topic: ' + (card.topic || 'Core Curriculum');

      const backEx = document.getElementById('fc-back-example');
      if (backEx) backEx.innerText = card.example || card.topic || 'Verified Recall';

      const repBadge = document.getElementById('fc-repetition-badge');
      if (repBadge) {
        const reps = card.repetitions || 1;
        repBadge.innerText = \`Box \${Math.min(5, reps)} • \${reps > 2 ? 'Mastered' : 'Active Recall'}\`;
      }

      if (window.lucide) window.lucide.createIcons();
    }

    function flipFlashcard() {
      const cardElem = document.getElementById('flashcard-card-element');
      if (cardElem) cardElem.classList.toggle('flashcard-flipped');
    }

    function navigateFlashcard(direction) {
      renderActiveFlashcard(AppState.currentFlashcardIndex + direction);
    }

    function shuffleFlashcards() {
      if (!AppState.flashcards || AppState.flashcards.length <= 1) return;
      for (let i = AppState.flashcards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [AppState.flashcards[i], AppState.flashcards[j]] = [AppState.flashcards[j], AppState.flashcards[i]];
      }
      renderActiveFlashcard(0);
      triggerLevelUpToast('Deck Shuffled', 'Randomized');
    }

    function restartFlashcards() {
      renderActiveFlashcard(0);
    }

    async function handleFlashcardReview(rating) {
      const card = AppState.flashcards[AppState.currentFlashcardIndex];
      if (!card) return;

      const ratingStr = (typeof rating === 'string') ? rating : (rating ? 'know' : 'again');
      const isKnown = ratingStr === 'know';
      const isHard = ratingStr === 'hard';

      try {
        const res = await fetch('/api/independent/flashcards/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            cardId: card.id, 
            flashcardId: card.id,
            rating: ratingStr,
            recalledCorrectly: isKnown 
          })
        });
        const data = await res.json();
        if (isKnown) {
          triggerLevelUpToast('Spaced Repetition Mastered', '+10 XP');
        } else if (isHard) {
          triggerLevelUpToast('Partial Recall Recorded', '+5 XP');
        }
        navigateFlashcard(1);
        refreshOverview();
      } catch (e) {
        console.error(e);
      }
    }

    function openCreateFlashcardModal() {
      const frontInput = document.getElementById('mcf-front');
      const backInput = document.getElementById('mcf-back');
      const topicInput = document.getElementById('mcf-topic');
      if (frontInput) frontInput.value = '';
      if (backInput) backInput.value = '';
      if (topicInput) topicInput.value = '';
      openModal('modal-custom-flashcard');
    }

    async function saveCustomFlashcard() {
      const subject = document.getElementById('mcf-subject')?.value || 'Mathematics';
      const topic = document.getElementById('mcf-topic')?.value || 'General Revision';
      const front = document.getElementById('mcf-front')?.value || '';
      const back = document.getElementById('mcf-back')?.value || '';

      if (!front.trim() || !back.trim()) {
        alert('Please fill in both the Question (Front) and Answer (Back).');
        return;
      }

      try {
        const res = await fetch('/api/independent/flashcards/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject, topic, front, back })
        });
        const data = await res.json();
        if (data.success && data.card) {
          AppState.flashcards = AppState.flashcards || [];
          AppState.flashcards.unshift(data.card);
          closeModal('modal-custom-flashcard');
          renderActiveFlashcard(0);
          triggerLevelUpToast('Custom Card Added', '+1 Card');
          refreshOverview();
        }
      } catch (e) {
        console.error(e);
      }
    }

    // Keyboard Shortcuts for Flashcards
    window.addEventListener('keydown', (e) => {
      const fcView = document.getElementById('subview-flashcards');
      if (fcView && !fcView.classList.contains('hidden') && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          flipFlashcard();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigateFlashcard(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigateFlashcard(-1);
        }
      }
    });`;

if (content.includes(targetSnippet)) {
  content = content.replace(targetSnippet, upgradedSnippet);
  fs.writeFileSync(targetFile, content, 'utf8');
  console.log('Successfully upgraded flashcard and exam controllers in independent.html!');
} else {
  console.log('Target snippet not matched directly. Searching for launchExamSession...');
}

const Drill = (() => {
  const MODE_DURATION = { 'mental-math': 30, 'verbal-flash': 90, 'di-flash': 60 };
  const MODE_SECTION = { 'mental-math': 'Quant', 'verbal-flash': 'Verbal', 'di-flash': 'Data Insights' };

  let allQuestions = [];
  let loaded = false;
  let currentMode = null;
  let currentQuestion = null;
  let timerHandle = null;
  let timerStart = 0;
  let answered = false;

  async function loadQuestions() {
    if (loaded) return allQuestions;
    const res = await fetch('data/drill-questions.json');
    allQuestions = await res.json();
    loaded = true;
    return allQuestions;
  }

  function pickQuestion(mode) {
    const pool = allQuestions.filter((q) => q.mode === mode);
    const seenMap = Store.getDrillSeen();
    let seen = new Set(seenMap[mode] || []);

    let candidates = pool.filter((q) => !seen.has(q.id));
    if (candidates.length === 0) {
      seen = new Set();
      candidates = pool;
    }

    const question = candidates[Math.floor(Math.random() * candidates.length)];
    seen.add(question.id);
    seenMap[mode] = Array.from(seen);
    Store.setDrillSeen(seenMap);
    return question;
  }

  function startMode(mode) {
    currentMode = mode;
    document.getElementById('bottom-nav').classList.add('hidden');
    document.getElementById('drill-overlay').classList.remove('hidden');
    nextQuestion();
  }

  function nextQuestion() {
    clearTimer();
    answered = false;
    currentQuestion = pickQuestion(currentMode);
    renderQuestion();
    startTimer(MODE_DURATION[currentMode]);
  }

  function renderQuestion() {
    document.getElementById('drill-category').textContent = currentQuestion.category;
    document.getElementById('drill-prompt').textContent = currentQuestion.prompt;
    document.getElementById('drill-feedback').classList.add('hidden');
    document.getElementById('drill-next-btn').classList.add('hidden');

    const optionsEl = document.getElementById('drill-options');
    optionsEl.innerHTML = '';
    currentQuestion.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'drill-option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleAnswer(opt, btn));
      optionsEl.appendChild(btn);
    });
  }

  function startTimer(seconds) {
    const bar = document.getElementById('drill-timer-bar');
    bar.classList.remove('warn', 'danger');
    bar.style.width = '100%';
    timerStart = Date.now();
    const durationMs = seconds * 1000;

    timerHandle = setInterval(() => {
      const elapsed = Date.now() - timerStart;
      const remaining = Math.max(0, durationMs - elapsed);
      const pct = (remaining / durationMs) * 100;
      bar.style.width = pct + '%';
      if (pct < 20) bar.classList.add('danger');
      else if (pct < 50) bar.classList.add('warn');

      if (remaining <= 0) {
        clearTimer();
        handleTimeout();
      }
    }, 100);
  }

  function clearTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function handleTimeout() {
    if (answered) return;
    answered = true;
    logAttempt(false);
    revealAnswer(null);
  }

  function handleAnswer(selected, btnEl) {
    if (answered) return;
    answered = true;
    clearTimer();
    const isCorrect = selected === currentQuestion.answer;
    logAttempt(isCorrect);
    revealAnswer(selected);
  }

  function revealAnswer(selected) {
    document.querySelectorAll('.drill-option-btn').forEach((btn) => {
      btn.disabled = true;
      if (btn.textContent === currentQuestion.answer) btn.classList.add('correct');
      else if (btn.textContent === selected) btn.classList.add('incorrect');
    });

    const isCorrect = selected === currentQuestion.answer;
    const feedback = document.getElementById('drill-feedback');
    feedback.classList.remove('hidden');
    feedback.innerHTML = `
      <div class="drill-feedback-title ${isCorrect ? 'correct' : 'incorrect'}">
        ${selected === null ? "Time's up" : isCorrect ? 'Correct' : 'Incorrect'}
      </div>
      <div>${currentQuestion.explanation}</div>
    `;
    document.getElementById('drill-next-btn').classList.remove('hidden');
  }

  function logAttempt(isCorrect) {
    Store.addSession({
      date: todayISO(),
      section: MODE_SECTION[currentMode],
      subtopic: currentQuestion.category,
      done: 1,
      correct: isCorrect ? 1 : 0,
      source: 'drill',
    });
  }

  function exitDrill() {
    clearTimer();
    document.getElementById('drill-overlay').classList.add('hidden');
    document.getElementById('bottom-nav').classList.remove('hidden');
    Tracker.renderLog();
    Progress.refresh();
    Subtopics.refresh();
  }

  function init() {
    document.querySelectorAll('.drill-mode-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await loadQuestions();
        startMode(btn.dataset.mode);
      });
    });
    document.getElementById('drill-next-btn').addEventListener('click', nextQuestion);
    document.getElementById('drill-exit-btn').addEventListener('click', exitDrill);
  }

  return { init };
})();

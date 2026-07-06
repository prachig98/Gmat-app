const Progress = (() => {
  const SECTION_COLORS = {
    Quant: 'var(--quant)',
    Verbal: 'var(--verbal)',
    'Data Insights': 'var(--di)',
  };

  function computeAccuracy(sessions, section) {
    const filtered = sessions.filter((s) => s.section === section);
    const done = filtered.reduce((sum, s) => sum + s.done, 0);
    const correct = filtered.reduce((sum, s) => sum + s.correct, 0);
    if (done === 0) return null;
    return Math.round((correct / done) * 100);
  }

  function computeStreak(sessions) {
    const dates = new Set(sessions.map((s) => s.date));
    const cursor = new Date();
    let cursorISO = toISODate(cursor);
    if (!dates.has(cursorISO)) {
      cursor.setDate(cursor.getDate() - 1);
      cursorISO = toISODate(cursor);
      if (!dates.has(cursorISO)) return 0;
    }
    let streak = 0;
    while (dates.has(cursorISO)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
      cursorISO = toISODate(cursor);
    }
    return streak;
  }

  function computeWeeksLeft() {
    const days = daysBetween(todayISO(), TEST_DATE);
    if (days <= 0) return 0;
    return Math.ceil(days / 7);
  }

  function renderDonuts() {
    const sessions = Store.getSessions();
    const container = document.getElementById('accuracy-donuts');
    container.innerHTML = Object.keys(SECTION_COLORS)
      .map((section) => {
        const acc = computeAccuracy(sessions, section);
        const color = SECTION_COLORS[section];
        const pct = acc === null ? 0 : acc;
        const bg =
          acc === null
            ? 'var(--surface-2)'
            : `conic-gradient(${color} ${pct * 3.6}deg, var(--surface-2) 0deg)`;
        return `
          <div class="donut-tile">
            <div class="donut" style="background:${bg}">
              <span>${acc === null ? '&ndash;' : acc + '%'}</span>
            </div>
            <div class="donut-label">${section}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderStats() {
    const sessions = Store.getSessions();
    document.getElementById('stat-streak').textContent = computeStreak(sessions);
    document.getElementById('stat-weeks-left').textContent = computeWeeksLeft();
  }

  function renderMockList() {
    const scores = Store.getMockScores();
    const container = document.getElementById('mock-list');
    if (!scores.length) {
      container.innerHTML = '<div class="empty-state">No mock scores yet.</div>';
      return;
    }
    container.innerHTML = scores
      .slice()
      .reverse()
      .map(
        (s) => `
        <div class="log-item">
          <div class="log-item-main">
            <span class="log-item-section">${s.score} / 805</span>
            <span class="log-item-meta">${formatShort(s.date)}</span>
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderMockChart() {
    const scores = Store.getMockScores();
    const container = document.getElementById('mock-chart');
    if (scores.length < 2) {
      container.innerHTML = scores.length
        ? '<div class="empty-state">Add another mock score to see a trend line.</div>'
        : '';
      return;
    }

    const w = 320;
    const h = 120;
    const pad = 16;
    const min = 200;
    const max = 805;
    const points = scores.map((s, i) => {
      const x = pad + (i / (scores.length - 1)) * (w - pad * 2);
      const y = h - pad - ((s.score - min) / (max - min)) * (h - pad * 2);
      return [x, y];
    });
    const polyline = points.map((p) => p.join(',')).join(' ');
    const circles = points
      .map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--accent)"><title>${scores[i].score}</title></circle>`)
      .join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
        <polyline points="${polyline}" fill="none" stroke="var(--accent)" stroke-width="2" />
        ${circles}
      </svg>
    `;
  }

  function handleMockSubmit(e) {
    e.preventDefault();
    const date = document.getElementById('mf-date').value;
    const score = parseInt(document.getElementById('mf-score').value, 10);
    if (!date || !score || score < 200 || score > 805) {
      alert('Enter a valid date and a score between 200 and 805.');
      return;
    }
    Store.addMockScore({ date, score });
    document.getElementById('mf-score').value = '';
    refresh();
  }

  function refresh() {
    renderDonuts();
    renderStats();
    renderMockList();
    renderMockChart();
  }

  function init() {
    document.getElementById('mf-date').value = todayISO();
    document.getElementById('mock-form').addEventListener('submit', handleMockSubmit);
    refresh();
  }

  return { init, refresh };
})();

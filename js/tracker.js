const Tracker = (() => {
  function populateSubtopics(section) {
    const select = document.getElementById('tf-subtopic');
    const list = SUBTOPICS[section] || [];
    if (!list.length) {
      select.innerHTML = '<option value="">Select section first</option>';
      select.disabled = true;
      return;
    }
    select.disabled = false;
    select.innerHTML = list.map((s) => `<option value="${s}">${s}</option>`).join('');
  }

  function handleSectionChange(e) {
    populateSubtopics(e.target.value);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const date = document.getElementById('tf-date').value;
    const section = document.getElementById('tf-section').value;
    const subtopic = document.getElementById('tf-subtopic').value;
    const done = parseInt(document.getElementById('tf-done').value, 10);
    const correct = parseInt(document.getElementById('tf-correct').value, 10);

    if (!date || !section || !subtopic || !done || correct < 0 || correct > done) {
      alert('Please fill out all fields correctly (correct cannot exceed done).');
      return;
    }

    Store.addSession({ date, section, subtopic, done, correct });
    renderLog();
    Progress.refresh();
    Subtopics.refresh();

    document.getElementById('tf-done').value = '';
    document.getElementById('tf-correct').value = '';
  }

  function renderLog() {
    const container = document.getElementById('tracker-log');
    const sessions = Store.getSessions();
    if (!sessions.length) {
      container.innerHTML = '<div class="empty-state">No sessions logged yet. Add your first one above.</div>';
      return;
    }

    container.innerHTML = sessions
      .map((s) => {
        const pct = s.done > 0 ? Math.round((s.correct / s.done) * 100) : 0;
        const low = pct < 70;
        const tag = s.source === 'drill' ? '<span class="log-item-tag">drill</span>' : '';
        return `
          <div class="log-item">
            <div class="log-item-main">
              <span class="log-item-section">${s.section}${tag}</span>
              <span class="log-item-meta">${formatShort(s.date)} &middot; ${s.subtopic}</span>
            </div>
            <div class="log-item-score ${low ? 'low' : ''}">${s.correct}/${s.done}<br/>${pct}%</div>
          </div>
        `;
      })
      .join('');
  }

  function init() {
    document.getElementById('tf-date').value = todayISO();
    document.getElementById('tf-section').addEventListener('change', handleSectionChange);
    document.getElementById('tracker-form').addEventListener('submit', handleSubmit);
    renderLog();
  }

  return { init, renderLog };
})();

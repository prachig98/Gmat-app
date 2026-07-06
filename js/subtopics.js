const Subtopics = (() => {
  function accuracyFor(sessions, section, subtopic) {
    const filtered = sessions.filter((s) => s.section === section && s.subtopic === subtopic);
    const done = filtered.reduce((sum, s) => sum + s.done, 0);
    const correct = filtered.reduce((sum, s) => sum + s.correct, 0);
    if (done === 0) return null;
    return Math.round((correct / done) * 100);
  }

  function dotClass(acc) {
    if (acc === null) return 'dot-grey';
    if (acc >= 80) return 'dot-green';
    if (acc >= 70) return 'dot-yellow';
    return 'dot-red';
  }

  function render() {
    const sessions = Store.getSessions();
    const container = document.getElementById('subtopics-list');

    container.innerHTML = Object.entries(SUBTOPICS)
      .map(([section, subtopicList], idx) => {
        const rows = subtopicList
          .map((sub) => {
            const acc = accuracyFor(sessions, section, sub);
            return `
              <div class="subtopic-row">
                <span class="subtopic-name"><span class="dot ${dotClass(acc)}"></span>${sub}</span>
                <span class="subtopic-acc">${acc === null ? 'No data' : acc + '%'}</span>
              </div>
            `;
          })
          .join('');

        return `
          <div class="subject-block${idx === 0 ? ' expanded' : ''}" data-section="${section}">
            <div class="subject-header">
              <h3>${section}</h3>
              <span class="chevron">&#9660;</span>
            </div>
            <div class="subject-body">${rows}</div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.subject-header').forEach((header) => {
      header.addEventListener('click', () => {
        header.parentElement.classList.toggle('expanded');
      });
    });
  }

  function init() {
    render();
  }

  return { init, refresh: render };
})();

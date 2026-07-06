const Calendar = (() => {
  let weeks = [];

  function render() {
    weeks = buildStudyWeeks();
    renderBanner();
    renderWeeks();
    renderReference();
  }

  function renderBanner() {
    const banner = document.getElementById('test-day-banner');
    const today = todayISO();
    const daysLeft = daysBetween(today, TEST_DATE);
    banner.classList.add('visible');
    if (daysLeft >= 0) {
      banner.innerHTML = `<strong>GMAT Test Day &mdash; ${formatWithDay(TEST_DATE)}</strong>${TEST_LOCATION} &middot; ${daysLeft} day${daysLeft === 1 ? '' : 's'} to go`;
    } else {
      banner.innerHTML = `<strong>GMAT Test Day &mdash; ${formatWithDay(TEST_DATE)}</strong>${TEST_LOCATION}`;
    }
  }

  function renderReference() {
    const el = document.getElementById('reference-events');
    el.innerHTML = REFERENCE_EVENTS.map(
      (e) => `Reference: ${e.label} &mdash; ${formatShort(e.date)}`
    ).join('<br/>');
  }

  function renderWeeks() {
    const container = document.getElementById('calendar-weeks');
    const today = todayISO();
    container.innerHTML = '';

    weeks.forEach((week) => {
      const card = document.createElement('div');
      card.className = 'week-card' + (week.containsTestDay ? ' is-test-week' : '');
      card.dataset.week = week.weekNum;

      const isCurrentWeek = today >= week.startDate && today <= week.endDate;
      if (isCurrentWeek) card.classList.add('expanded');

      const pillsHtml = week.pills
        .map((p) => `<span class="pill pill-${p}">${PILL_LABELS[p]}</span>`)
        .join('');

      const daysHtml = week.days
        .map((day) => renderDay(day, today))
        .join('');

      card.innerHTML = `
        <div class="week-card-header">
          <div class="week-card-top">
            <div>
              <div class="week-title">Week ${week.weekNum}${week.containsTestDay ? ' &mdash; Test Week' : ''}</div>
              <div class="week-dates">${formatShort(week.startDate)} &ndash; ${formatShort(week.endDate)}</div>
            </div>
            <span class="chevron">&#9660;</span>
          </div>
          <div class="pill-row">${pillsHtml}</div>
        </div>
        <div class="week-card-body">${daysHtml}</div>
      `;

      card.querySelector('.week-card-header').addEventListener('click', () => {
        card.classList.toggle('expanded');
      });

      container.appendChild(card);
    });
  }

  function renderDay(day, today) {
    const eventsHtml = day.events
      .map((e) => `<div class="day-event${e.tbd ? ' tbd' : ''}">${e.icon} ${e.label}</div>`)
      .join('');

    const subtopicHtml = day.subtopic ? `<div class="day-subtopic">${day.subtopic}</div>` : '';

    return `
      <div class="day-row${day.date === today ? ' is-today' : ''}">
        <div class="day-date">${DAY_SHORT[day.dow]}<br/>${formatShort(day.date)}</div>
        <div class="day-info">
          <div class="day-focus">${day.isTestDay ? 'GMAT Test Day' : day.section}</div>
          ${subtopicHtml}
          ${eventsHtml ? `<div class="day-events">${eventsHtml}</div>` : ''}
        </div>
      </div>
    `;
  }

  function expandAll() {
    document.querySelectorAll('.week-card').forEach((c) => c.classList.add('expanded'));
  }

  function collapseAll() {
    document.querySelectorAll('.week-card').forEach((c) => c.classList.remove('expanded'));
  }

  function init() {
    render();
    document.getElementById('expand-all-btn').addEventListener('click', expandAll);
    document.getElementById('collapse-all-btn').addEventListener('click', collapseAll);
  }

  return { init };
})();

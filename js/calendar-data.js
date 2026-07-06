// Static study-plan data for the Calendar tab.
// Dates are plain "YYYY-MM-DD" strings, parsed as local dates (see dateUtils.js).

const STUDY_START = '2026-07-01';
const STUDY_END = '2026-10-16';
const TEST_DATE = '2026-10-16';
const TEST_LOCATION = 'Pearson Professional Centres, Toronto';

const SUBTOPICS = {
  Quant: [
    'Arithmetic and Number Properties',
    'Algebra',
    'Word Problems (Rates / Ratios / Percents)',
    'Geometry',
    'Statistics and Data Analysis',
  ],
  Verbal: ['Critical Reasoning', 'Reading Comprehension'],
  'Data Insights': [
    'Data Sufficiency',
    'Multi-Source Reasoning',
    'Table Analysis',
    'Graphics Interpretation',
    'Two-Part Analysis',
  ],
};

// Day-of-week rotation (0=Sun .. 6=Sat) driving the default study focus for every week.
const WEEKDAY_PLAN = {
  0: { section: 'Rest', subtopic: null },
  1: { section: 'Quant', subtopic: 'Algebra' },
  2: { section: 'Verbal', subtopic: 'Critical Reasoning' },
  3: { section: 'Data Insights', subtopic: 'Data Sufficiency' },
  4: { section: 'Quant', subtopic: 'Word Problems (Rates / Ratios / Percents)' },
  5: { section: 'Verbal', subtopic: 'Reading Comprehension' },
  6: { section: 'Data Insights', subtopic: 'Review + Table Analysis' },
};

// Official mock exams.
const MOCKS = [
  { id: 'mock-1', date: '2026-07-05', label: 'Mock 1', fee: 'Free' },
  { id: 'mock-2', date: '2026-07-26', label: 'Mock 2', fee: 'Free' },
  { id: 'mock-3', date: '2026-08-16', label: 'Mock 3', fee: 'Paid' },
  { id: 'mock-4', date: '2026-08-30', label: 'Mock 4', fee: 'Paid' },
  { id: 'mock-5', date: '2026-09-27', label: 'Mock 5', fee: 'Paid' },
  { id: 'mock-6', date: '2026-10-04', label: 'Mock 6', fee: 'Paid' },
];

// Personal / life events layered onto the calendar. `tbd: true` means the date is a placeholder.
const PERSONAL_EVENTS = [
  { date: '2026-07-11', label: 'Birthday', icon: '\u{1F382}', type: 'personal', tbd: false },
  { date: '2026-07-18', label: 'Concert - TBD', icon: '\u{1F3B5}', type: 'personal', tbd: true },
  { date: '2026-08-15', label: 'Concert - TBD', icon: '\u{1F3B5}', type: 'personal', tbd: true },
  { date: '2026-08-22', label: 'GMAT Tours Event - Toronto (date TBD)', icon: '\u{1F393}', type: 'mba', tbd: true },
  { date: '2026-09-05', label: 'RUFUS DU SOL', icon: '\u{1F3B6}', type: 'personal', tbd: false },
  { date: '2026-09-15', label: 'McLean work trip (date TBD)', icon: '\u{1F4BC}', type: 'personal', tbd: true },
  { date: '2026-09-19', label: 'QS MBA Event - Toronto (date TBD)', icon: '\u{1F393}', type: 'mba', tbd: true },
];

// Reference-only event outside the study window (shown as a footer note, not a calendar day).
const REFERENCE_EVENTS = [
  { date: '2026-11-01', label: 'Access MBA Event (post-test, reference only)' },
];

function buildStudyWeeks() {
  const start = parseISODate(STUDY_START);
  const end = parseISODate(STUDY_END);
  const mocksByDate = Object.fromEntries(MOCKS.map((m) => [m.date, m]));
  const eventsByDate = {};
  PERSONAL_EVENTS.forEach((e) => {
    (eventsByDate[e.date] = eventsByDate[e.date] || []).push(e);
  });

  const days = [];
  let cursor = new Date(start);
  while (cursor <= end) {
    const iso = toISODate(cursor);
    const dow = cursor.getDay();
    const isTestDay = iso === TEST_DATE;
    const mock = mocksByDate[iso];

    let section, subtopic, pill;
    if (isTestDay) {
      section = 'Test Day';
      subtopic = null;
      pill = 'mock';
    } else if (mock) {
      section = `${mock.label} (${mock.fee})`;
      subtopic = null;
      pill = 'mock';
    } else {
      const plan = WEEKDAY_PLAN[dow];
      section = plan.section;
      subtopic = plan.subtopic;
      pill = pillTypeForSection(section);
    }

    days.push({
      date: iso,
      dow,
      section,
      subtopic,
      pill,
      isTestDay,
      isMock: Boolean(mock),
      events: eventsByDate[iso] || [],
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const chunk = days.slice(i, i + 7);
    const weekNum = weeks.length + 1;
    const pills = Array.from(new Set(chunk.map((d) => d.pill)));
    if (chunk.some((d) => d.events.some((e) => e.type === 'mba'))) pills.push('mba');
    weeks.push({
      weekNum,
      startDate: chunk[0].date,
      endDate: chunk[chunk.length - 1].date,
      days: chunk,
      pills: Array.from(new Set(pills)),
      containsTestDay: chunk.some((d) => d.isTestDay),
    });
  }
  return weeks;
}

function pillTypeForSection(section) {
  if (section === 'Rest') return 'rest';
  if (section === 'Quant') return 'quant';
  if (section === 'Verbal') return 'verbal';
  if (section === 'Data Insights') return 'di';
  return 'rest';
}

const PILL_LABELS = {
  quant: 'Quant',
  verbal: 'Verbal',
  di: 'Data Insights',
  mock: 'Mock',
  mba: 'MBA Event',
  rest: 'Rest',
};

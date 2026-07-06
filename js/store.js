// Shared localStorage-backed data store for study sessions (Tracker + Drill) and mock scores.

const SESSIONS_KEY = 'gmat_sessions_v1';
const MOCK_SCORES_KEY = 'gmat_mock_scores_v1';
const DRILL_SEEN_KEY = 'gmat_drill_seen_v1';

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const Store = {
  getSessions() {
    try {
      return JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
    } catch (e) {
      return [];
    }
  },

  addSession(session) {
    const sessions = this.getSessions();
    sessions.unshift({ id: makeId(), source: 'manual', ...session });
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    return sessions;
  },

  getMockScores() {
    try {
      return JSON.parse(localStorage.getItem(MOCK_SCORES_KEY) || '[]');
    } catch (e) {
      return [];
    }
  },

  addMockScore(entry) {
    const scores = this.getMockScores();
    scores.push({ id: makeId(), ...entry });
    scores.sort((a, b) => a.date.localeCompare(b.date));
    localStorage.setItem(MOCK_SCORES_KEY, JSON.stringify(scores));
    return scores;
  },

  getDrillSeen() {
    try {
      return JSON.parse(localStorage.getItem(DRILL_SEEN_KEY) || '{}');
    } catch (e) {
      return {};
    }
  },

  setDrillSeen(seenByMode) {
    localStorage.setItem(DRILL_SEEN_KEY, JSON.stringify(seenByMode));
  },
};

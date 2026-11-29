import { createContext, useContext, useEffect, useReducer } from 'react';
import { AVATARS, BADGES, COINS, TITLES, XP } from '../data/constants.js';

const KEY = 'lomdim-bekef-v1';
const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('en-CA'); };

export const initialState = {
  version: 1,
  profile: null, // { name, grade, avatar, pace, focus, tone, theme, title }
  xp: 0,
  coins: 0,
  streak: { count: 0, last: null },
  tracks: {}, // key → { subjectId, topic, unlocked, stars: {level: 1-3}, lastAccuracy, updated }
  unlockedAvatars: AVATARS.filter((a) => a.cost === 0).map((a) => a.id),
  badges: [],
  titles: ['rookie'],
  stats: { questsDone: 0, perfects: 0, bosses: 0, bestStreak: 0, subjectsPlayed: [], topicsPlayed: [], bossBySubject: {}, bestCombo: 0, gamesSolved: 0 },
  settings: { sound: true },
  reports: [],
  lastResult: null,
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const s = JSON.parse(raw);
    // tracks from the old AI version (no packId) can't be replayed – drop them
    const tracks = Object.fromEntries(Object.entries(s.tracks || {}).filter(([, t]) => t.packId));
    return { ...initialState, ...s, tracks, stats: { ...initialState.stats, ...s.stats }, settings: { ...initialState.settings, ...(s.settings?.sound !== undefined ? { sound: s.settings.sound } : {}) }, lastResult: null };
  } catch {
    return initialState;
  }
}


function reducer(state, a) {
  switch (a.type) {
    case 'ONBOARD':
      return { ...state, profile: { title: 'rookie', ...a.profile } };
    case 'UPDATE_PROFILE':
      return { ...state, profile: { ...state.profile, ...a.patch } };
    case 'SETTINGS':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'ADD_XP':
      return { ...state, xp: state.xp + a.amount };
    case 'OPEN_TRACK': {
      const t = state.tracks[a.packId] || { packId: a.packId, subjectId: a.subjectId, topic: a.topic, unlocked: 1, stars: {}, lastAccuracy: null };
      return { ...state, tracks: { ...state.tracks, [a.packId]: { ...t, updated: Date.now() } } };
    }
    case 'COMPLETE_QUEST': {
      const { packId, subjectId, topic, level, accuracy, combo = 0, games = 0 } = a;
      const k = packId;
      const t = state.tracks[k] || { packId, subjectId, topic, unlocked: 1, stars: {} };
      const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.6 ? 2 : 1;
      const perfect = accuracy === 1;
      const isBoss = level === 4;
      const bossWon = isBoss && accuracy >= 0.6;

      // streak
      const d = today();
      let streak = state.streak;
      if (streak.last !== d) streak = { count: streak.last === yesterday() ? streak.count + 1 : 1, last: d };

      const xpGain = XP.quest + (perfect ? XP.perfect : 0);
      const coinGain = COINS.quest + (perfect ? COINS.perfect : 0) + (bossWon ? COINS.boss : 0);

      const stats = {
        ...state.stats,
        questsDone: state.stats.questsDone + 1,
        perfects: state.stats.perfects + (perfect ? 1 : 0),
        bosses: state.stats.bosses + (bossWon ? 1 : 0),
        bestStreak: Math.max(state.stats.bestStreak, streak.count),
        subjectsPlayed: [...new Set([...(state.stats.subjectsPlayed || []), subjectId])],
        topicsPlayed: [...new Set([...(state.stats.topicsPlayed || []), packId])],
        bestCombo: Math.max(state.stats.bestCombo || 0, combo),
        gamesSolved: (state.stats.gamesSolved || 0) + games,
        bossBySubject: bossWon ? { ...state.stats.bossBySubject, [subjectId]: true } : state.stats.bossBySubject,
      };
      const xp = state.xp + xpGain;
      const next = { ...state, xp };
      const newBadges = BADGES.filter((b) => !state.badges.includes(b.id) && b.check(stats, next)).map((b) => b.id);
      const newTitles = TITLES.filter((x) => !state.titles.includes(x.id) && x.need(stats)).map((x) => x.id);
      const unlocked = Math.min(4, Math.max(t.unlocked, level < 4 ? level + 1 : 4));

      return {
        ...state,
        xp,
        coins: state.coins + coinGain,
        streak,
        stats,
        badges: [...state.badges, ...newBadges],
        titles: [...state.titles, ...newTitles],
        tracks: { ...state.tracks, [k]: { ...t, unlocked, stars: { ...t.stars, [level]: Math.max(stars, t.stars?.[level] || 0) }, lastAccuracy: accuracy, updated: Date.now() } },
        lastResult: { xpGain, coinGain, stars, perfect, isBoss, bossWon, newBadges, newTitles, streak: streak.count, accuracy, questXp: a.questXp || 0, levelBefore: a.levelBefore },
      };
    }
    case 'BUY_AVATAR': {
      const av = AVATARS.find((x) => x.id === a.id);
      if (!av || state.unlockedAvatars.includes(a.id) || state.coins < av.cost) return state;
      return { ...state, coins: state.coins - av.cost, unlockedAvatars: [...state.unlockedAvatars, a.id], profile: { ...state.profile, avatar: a.id } };
    }
    case 'REPORT':
      return { ...state, reports: [...state.reports.slice(-49), { ...a.report, at: Date.now() }] };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      const { lastResult, ...persist } = state;
      localStorage.setItem(KEY, JSON.stringify(persist));
    } catch { /* storage full or blocked – game still works for this session */ }
  }, [state]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

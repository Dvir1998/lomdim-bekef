import { TONE_LINES } from '../data/constants.js';
import packs from './packs/index.js';

export const PACKS = packs;
export const packById = (id) => PACKS.find((p) => p.id === id);
export const packsFor = (subject, grade) => PACKS.filter((p) => p.subject === subject && (!grade || p.grades.includes(grade)));

const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const GAMES = ['match', 'order', 'blank', 'sort'];

// Shuffle answer options (keeping track of the right one) so the answer isn't always in the same spot.
function prepare(t) {
  if (!['mcq', 'fix', 'blank'].includes(t.type)) return { ...t };
  const order = shuffle(t.options.map((_, i) => i));
  return { ...t, options: order.map((i) => t.options[i]), correctIndex: order.indexOf(t.correctIndex) };
}

export function pickTasks(pack, level) {
  const t = pack.tasks;
  if (level === 1) return [t[0], t[1], t[2]];
  if (level === 2) return [t[3], t[4], t[5]];
  if (level === 3) return [t[6], t[7], t[8], t[9]];
  const games = shuffle(t.filter((x) => GAMES.includes(x.type))).slice(0, 2);
  const rest = shuffle(t.filter((x) => !GAMES.includes(x.type))).slice(0, 3);
  return shuffle([...games, ...rest]);
}

const INTROS = {
  cynical: (t) => `אז החלטת ללמוד על ${t}. אמיץ. בוא נראה כמה זמן זה מחזיק לפני שאתה בודק את הטלפון 😏`,
  funny: (t) => `${t}? יאללה, זה הולך להיות יותר כיף ממה שזה נשמע. מבטיח (בערך) 😂`,
  pro: (t) => `בשלב הזה נלמד את עקרונות הבסיס של ${t}.`,
  story: (t) => `גיבור! ממלכת "${t}" בסכנה, ורק הידע שלך יכול להציל אותה. המסע מתחיל עכשיו ⚔️`,
  short: (t) => `${t}. יאללה.`,
};

export function buildQuest(pack, level, tone) {
  const lines = TONE_LINES[tone] || TONE_LINES.pro;
  return {
    title: level === 4 ? `שלב בוס: ${pack.title}` : pack.title,
    intro: (INTROS[tone] || INTROS.pro)(pack.title),
    chunks: pack.chunks,
    keyTakeaway: pack.takeaway,
    recap: level > 1, // levels 2+ open with a short recap instead of the full lesson
    questions: pickTasks(pack, level).map((x, i) => ({ ...prepare(x), praise: lines.right[i % lines.right.length] })),
  };
}

export function searchPacks(q) {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return [];
  return PACKS.filter((p) => p.title.toLowerCase().includes(s) || p.chunks.some((c) => c.heading.toLowerCase().includes(s)) || (p.keywords || '').includes(s)).slice(0, 8);
}

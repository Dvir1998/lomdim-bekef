export const TONES = [
  { id: 'cynical', label: 'ציני ושנון', emoji: '😏', desc: 'הומור יבש ועקיצות חביבות. "אני יודע שהיית מעדיף טיקטוק"' },
  { id: 'funny', label: 'הומוריסטי וזורם', emoji: '😂', desc: 'ממים, אנלוגיות מצחיקות ובדיחות קלילות' },
  { id: 'pro', label: "מקצועי ותכל'סי", emoji: '🎯', desc: 'ברור, מסודר ומכבד, בלי מריחות' },
  { id: 'story', label: 'סיפורי והרפתקאות', emoji: '🗺️', desc: 'כל שיעור הוא משימה ואתה הגיבור' },
  { id: 'short', label: 'קצר ולעניין', emoji: '⚡', desc: '2-3 נקודות לכל רעיון, אפס חפירות' },
];

export const THEMES = [
  { id: 'cinema', label: 'סרט אנימציה', emoji: '🎬', desc: 'עולם קולנועי, דמויות תלת-ממד וכותרות זהב', swatch: ['#0a1230', '#ffb020', '#a78bfa'] },
  { id: 'cyber', label: 'סייבר / גיימינג', emoji: '🕹️', desc: 'מצב כהה, ניאון זוהר ואנרגטי', swatch: ['#0b0f1f', '#22d3ee', '#a855f7'] },
  { id: 'zen', label: 'נקי ורגוע', emoji: '🌿', desc: 'פסטל רך, נקי, מינימום רעש', swatch: ['#f7f7f2', '#7aa892', '#c9b8e8'] },
  { id: 'pop', label: 'קומיקס וצבעוני', emoji: '💥', desc: 'צבעים חזקים, כרטיסים בולטים, כיף', swatch: ['#fff3c4', '#ff4d6d', '#3a86ff'] },
];

export const GRADES = [
  { id: 'elementary', label: 'יסודי', sub: 'כיתות ג׳-ו׳' },
  { id: 'middle', label: 'חטיבת ביניים', sub: 'כיתות ז׳-ט׳' },
  { id: 'high', label: 'תיכון', sub: 'כיתות י׳-י״ב' },
];

export const PACES = [
  { id: 'challenge', label: 'קל לי ורוצה אתגר', emoji: '🚀' },
  { id: 'normal', label: 'קצב רגיל', emoji: '🚶' },
  { id: 'gentle', label: 'צריך הסברים פשוטים ואיטיים', emoji: '🐢' },
];

// Subjects by school stage, in the spirit of the Israeli Ministry of Education curriculum.
// Topic content lives in src/content/packs (one or more packs per subject per stage).
const E = 'elementary', M = 'middle', H = 'high';
export const SUBJECTS = [
  { id: 'math', label: 'מתמטיקה', emoji: '🧮', color: '#f59e0b', grades: [E, M, H] },
  { id: 'hebrew', label: 'עברית ולשון', emoji: '✍️', color: '#0891b2', grades: [E, M, H] },
  { id: 'english', label: 'אנגלית', emoji: '🇬🇧', color: '#2563eb', grades: [E, M, H] },
  { id: 'literature', label: 'ספרות', emoji: '📚', color: '#db2777', grades: [E, M, H] },
  { id: 'bible', label: 'תנ"ך', emoji: '📜', color: '#a16207', grades: [E, M, H] },
  { id: 'moledet', label: 'מולדת, חברה ואזרחות', emoji: '🏡', color: '#16a34a', grades: [E] },
  { id: 'science', label: 'מדע וטכנולוגיה', emoji: '🔬', color: '#059669', grades: [E, M] },
  { id: 'history', label: 'היסטוריה', emoji: '🏛️', color: '#b45309', grades: [M, H] },
  { id: 'geography', label: 'גאוגרפיה', emoji: '🌍', color: '#0d9488', grades: [M, H] },
  { id: 'civics', label: 'אזרחות', emoji: '⚖️', color: '#4f46e5', grades: [M, H] },
  { id: 'arabic', label: 'ערבית', emoji: '🗣️', color: '#ea580c', grades: [M, H] },
  { id: 'cs', label: 'מדעי המחשב', emoji: '💻', color: '#475569', grades: [M, H] },
  { id: 'physics', label: 'פיזיקה', emoji: '⚛️', color: '#7c2d12', grades: [H] },
  { id: 'chemistry', label: 'כימיה', emoji: '🧪', color: '#be185d', grades: [H] },
  { id: 'biology', label: 'ביולוגיה', emoji: '🧬', color: '#15803d', grades: [H] },
  { id: 'ai', label: 'בינה מלאכותית', emoji: '🤖', color: '#7c3aed', grades: [E, M, H] },
];
export const subjectById = (id) => SUBJECTS.find((s) => s.id === id);

export const LEVEL_NAMES = { 1: 'רמה 1', 2: 'רמה 2', 3: 'רמה 3', 4: 'שלב בוס' };

export const AVATARS = [
  { id: 'fox', e: '🦊', cost: 0 }, { id: 'cat', e: '🐱', cost: 0 }, { id: 'robot', e: '🤖', cost: 0 },
  { id: 'alien', e: '👽', cost: 0 }, { id: 'panda', e: '🐼', cost: 0 }, { id: 'ninja', e: '🥷', cost: 0 },
  { id: 'unicorn', e: '🦄', cost: 40 }, { id: 'dragon', e: '🐉', cost: 60 }, { id: 'astronaut', e: '🧑‍🚀', cost: 80 },
  { id: 'wizard', e: '🧙', cost: 100 }, { id: 'phoenix', e: '🐦‍🔥', cost: 150 }, { id: 'crown', e: '👑', cost: 250 },
];

// Badges: check(stats, profile) → boolean
export const BADGES = [
  { id: 'first', e: '🌱', label: 'צעד ראשון', desc: 'סיימת שלב ראשון', check: (s) => s.questsDone >= 1 },
  { id: 'five', e: '🔥', label: 'על הגל', desc: 'סיימת 5 שלבים', check: (s) => s.questsDone >= 5 },
  { id: 'twenty', e: '🏆', label: 'מכונת למידה', desc: 'סיימת 20 שלבים', check: (s) => s.questsDone >= 20 },
  { id: 'perfect', e: '💯', label: 'מושלם', desc: 'שלב בלי אף טעות', check: (s) => s.perfects >= 1 },
  { id: 'boss', e: '🐲', label: 'קוטל בוסים', desc: 'ניצחת שלב בוס', check: (s) => s.bosses >= 1 },
  { id: 'streak3', e: '📅', label: 'שלושה ברצף', desc: 'רצף של 3 ימים', check: (s) => s.bestStreak >= 3 },
  { id: 'streak7', e: '⭐', label: 'שבוע שלם', desc: 'רצף של 7 ימים', check: (s) => s.bestStreak >= 7 },
  { id: 'explorer', e: '🧭', label: 'חוקר', desc: 'שיחקת ב-3 מקצועות שונים', check: (s) => (s.subjectsPlayed || []).length >= 3 },
  { id: 'polymath', e: '🌈', label: 'איש אשכולות', desc: 'שיחקת ב-7 מקצועות שונים', check: (s) => (s.subjectsPlayed || []).length >= 7 },
  { id: 'combo5', e: '⚡', label: 'קומבו מטורף', desc: 'רצף של 5 תשובות נכונות', check: (s) => s.bestCombo >= 5 },
  { id: 'gamer', e: '🎮', label: 'גיימר', desc: 'פתרת 10 משחקים (התאמה, סדר, מיון...)', check: (s) => s.gamesSolved >= 10 },
  { id: 'curious', e: '💡', label: 'סקרן', desc: 'שיחקת ב-5 נושאים שונים', check: (s) => (s.topicsPlayed || []).length >= 5 },
  { id: 'xp1000', e: '💎', label: 'אלף נקודות', desc: 'צברת 1,000 XP', check: (s, p) => p.xp >= 1000 },
];

// Titles unlock from achievements; first match per subject mastery uses subject label.
export const TITLES = [
  { id: 'rookie', label: 'טירון סקרן', need: () => true },
  { id: 'persistent', label: 'עקשן מקצועי', need: (s) => s.bestStreak >= 3 },
  { id: 'boss', label: 'צייד בוסים', need: (s) => s.bosses >= 1 },
  { id: 'sharp', label: 'חד כתער', need: (s) => s.perfects >= 3 },
  { id: 'master-math', label: 'מאסטר במתמטיקה', need: (s) => s.bossBySubject?.math },
  { id: 'master-history', label: 'מאסטר בהיסטוריה', need: (s) => s.bossBySubject?.history },
  { id: 'master-literature', label: 'אשף הספרות', need: (s) => s.bossBySubject?.literature },
  { id: 'master-ai', label: 'אלוף ה-AI', need: (s) => s.bossBySubject?.ai },
  { id: 'master-science', label: 'מדען צעיר', need: (s) => s.bossBySubject?.science },
  { id: 'master-english', label: 'English Champion', need: (s) => s.bossBySubject?.english },
  { id: 'master-hebrew', label: 'שומר הלשון', need: (s) => s.bossBySubject?.hebrew },
  { id: 'master-bible', label: 'בקיא בתנ"ך', need: (s) => s.bossBySubject?.bible },
  { id: 'master-geo', label: 'נווט עולמי', need: (s) => s.bossBySubject?.geography },
  { id: 'master-sci', label: 'מדען שטח', need: (s) => ['physics', 'chemistry', 'biology'].some((k) => s.bossBySubject?.[k]) },
  { id: 'master-cs', label: 'האקר חוקי', need: (s) => s.bossBySubject?.cs },
  { id: 'legend', label: 'אגדה', need: (s) => s.questsDone >= 30 },
];

export const XP = { lesson: 10, correctFirst: 20, correctRetry: 8, quest: 30, perfect: 20 };
export const COINS = { quest: 10, perfect: 5, boss: 25 };

// Player level: level n requires 100*n XP to pass → cumulative.
export function playerLevel(xp) {
  let lvl = 1, need = 100, acc = 0;
  while (xp >= acc + need) { acc += need; lvl++; need = 100 * lvl; }
  return { level: lvl, into: xp - acc, need };
}

export const LOADING_LINES = [
  'מכין לך שלב אש... 🔥', 'מחמם את המוח של ה-AI...', 'מסדר את השאלות לפי הגובה...',
  'מבריח את המשעמם מהשיעור...', 'טוען כוחות על... 🦸', 'מחביא את התשובות הנכונות במקומות טובים...',
];

export const TONE_LINES = {
  cynical: { right: ['טוב, את זה לא ציפיתי. כל הכבוד 😏', 'וואו, מישהו כאן באמת מקשיב', 'אוקיי גאון, נרשם לפרוטוקול'], wrong: 'כמעט. ממש כמעט. כמו "כמעט הכנתי שיעורי בית". הנה רמז:', done: 'נו, תודה שבחרת בי על פני טיקטוק. השלב מאחוריך.' },
  funny: { right: ['בום! 💥 המוח שלך על טורבו', 'יאסס! זה היה חלק כמו חמאה 🧈', 'ממש מגיע לך מם עם הכיתוב "אגדה"'], wrong: 'אופס! המוח עשה 404 לשנייה 😅 הנה רמז:', done: 'סיימת! המורה שלך היה בוכה מהתרגשות 🥹' },
  pro: { right: ['תשובה נכונה. עבודה טובה.', 'מדויק. ממשיכים.', 'נכון, והבנת את העיקרון.'], wrong: 'לא בדיוק. כדאי לחשוב שוב. רמז:', done: 'השלב הושלם בהצלחה.' },
  story: { right: ['השער נפתח! ⚔️ ממשיכים במסע', 'הדרקון נסוג! עוד צעד לאוצר', 'הקוסם מהנהן בהערכה 🧙'], wrong: 'המלכודת נסגרה... אבל הגיבור לא מוותר! מגילת רמז:', done: 'המשימה הושלמה, גיבור! האגדה שלך מתחילה להיכתב.' },
  short: { right: ['נכון ✓', 'בול.', 'יש!'], wrong: 'לא. רמז:', done: 'סיימת. הבא.' },
};

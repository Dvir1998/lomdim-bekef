import { useState } from 'react';
import { ChevronDown, Play, Search } from 'lucide-react';
import { GRADES, LEVEL_NAMES, SUBJECTS, subjectById } from '../data/constants.js';
import { PACKS, searchPacks } from '../content/index.js';
import { useStore } from '../lib/store.jsx';
import { displayName } from './ui.jsx';
import { GuideSay } from './Guide.jsx';

const GREET = {
  cynical: (n) => `היי ${n}. כן, שוב לימודים. אבל הפעם זה לא משעמם, מבטיח 😏`,
  funny: (n) => `${n}! המוח שלך מוכן לטעינה? 🧠⚡`,
  pro: (n) => `שלום ${n}, מה לומדים היום?`,
  story: (n) => `ברוך שובך, ${n} האמיץ. איזו ממלכה נכבוש היום? 🗺️`,
  short: (n) => `${n}. בוחרים נושא ← לומדים.`,
};
const gradeLabel = (g) => GRADES.find((x) => x.id === g)?.label;

export default function Home({ openPack }) {
  const { state } = useStore();
  const { profile, tracks } = state;
  const [open, setOpen] = useState(null);
  const [q, setQ] = useState('');
  const [showAll, setShowAll] = useState(false);
  const recent = Object.values(tracks).sort((a, b) => b.updated - a.updated).slice(0, 3);
  const results = searchPacks(q);
  const mine = SUBJECTS.filter((s) => s.grades.includes(profile.grade));
  const others = SUBJECTS.filter((s) => !s.grades.includes(profile.grade));

  const SubjectCard = ({ s }) => {
    const packs = PACKS.filter((p) => p.subject === s.id).sort((a, b) => b.grades.includes(profile.grade) - a.grades.includes(profile.grade));
    const isOpen = open === s.id;
    return (
      <div className={`card overflow-hidden ${isOpen ? 'col-span-2 md:col-span-3' : ''}`}>
        <button className="w-full p-4 text-right flex items-center gap-3" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
          <span className="text-4xl">{s.emoji}</span>
          <span className="flex-1 min-w-0 leading-tight">
            <span className="font-bold text-lg block">{s.label}</span>
            <span className="text-xs muted">{packs.length} {packs.length === 1 ? 'נושא' : 'נושאים'}</span>
          </span>
        </button>
        {isOpen && (
          <div className="px-4 pb-4 anim-fade">
            <div className="flex flex-wrap gap-2">
              {packs.map((p) => (
                <button key={p.id} className="chip" onClick={() => openPack(p.id)}>
                  {p.title}
                  {!p.grades.includes(profile.grade) && <span className="text-[11px] muted mr-1">({p.grades.map(gradeLabel).join('/')})</span>}
                  {tracks[p.id] && <span className="mr-1">⭐{Object.values(tracks[p.id].stars || {}).reduce((a, b) => a + b, 0)}</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="max-w-5xl mx-auto p-3 sm:p-5 space-y-5">
      <section className="anim-fade">
        <GuideSay tone={profile.tone} size={72}><h1 className="text-xl sm:text-2xl font-extrabold">{GREET[profile.tone]?.(displayName(profile))}</h1></GuideSay>
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="font-bold mb-2">ממשיכים מאיפה שעצרת</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {recent.map((t) => (
              <button key={t.packId} className="card p-4 text-right flex items-center gap-3 hover:scale-[1.01] transition" onClick={() => openPack(t.packId)}>
                <span className="text-3xl">{subjectById(t.subjectId)?.emoji || '✨'}</span>
                <span className="flex-1 min-w-0">
                  <span className="font-bold block truncate">{t.topic}</span>
                  <span className="text-xs muted">{LEVEL_NAMES[t.unlocked]} · {Object.values(t.stars || {}).reduce((a, b) => a + b, 0)} ⭐</span>
                </span>
                <Play size={18} style={{ color: 'var(--primary)' }} />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="card p-4">
        <label className="relative block">
          <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 muted" />
          <input className="input !pr-10" value={q} maxLength={40} onChange={(e) => setQ(e.target.value)} placeholder={`חיפוש נושא מתוך ${PACKS.length} נושאים... (למשל: שברים, ניוטון, דמוקרטיה)`} aria-label="חיפוש נושא" />
        </label>
        {q.trim().length >= 2 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {results.length ? results.map((p) => (
              <button key={p.id} className="chip" onClick={() => openPack(p.id)}>{subjectById(p.subject)?.emoji} {p.title}</button>
            )) : <p className="text-sm muted">לא מצאתי נושא כזה עדיין. נסו מילה אחרת, או בחרו מקצוע למטה.</p>}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-bold mb-2">המקצועות שלך · {gradeLabel(profile.grade)}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {mine.map((s) => <SubjectCard key={s.id} s={s} />)}
        </div>
      </section>

      {others.length > 0 && (
        <section>
          <button className="btn btn-ghost w-full" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}>
            {showAll ? 'הסתר' : 'הצג'} מקצועות של שכבות אחרות ({others.length}) <ChevronDown size={18} style={{ transform: showAll ? 'rotate(180deg)' : 'none' }} />
          </button>
          {showAll && <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">{others.map((s) => <SubjectCard key={s.id} s={s} />)}</div>}
        </section>
      )}
    </main>
  );
}

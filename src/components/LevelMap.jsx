import { ArrowRight, Lock, Play, Skull, Star } from 'lucide-react';
import { LEVEL_NAMES, subjectById } from '../data/constants.js';
import { packById } from '../content/index.js';
import { useStore } from '../lib/store.jsx';
import { Title3D } from './Stage.jsx';

export default function LevelMap({ packId, play, back }) {
  const { state } = useStore();
  const t = state.tracks[packId] || { unlocked: 1, stars: {} };
  const pack = packById(packId);
  const s = subjectById(pack.subject);
  const topic = pack.title;

  return (
    <main className="max-w-xl mx-auto p-3 sm:p-5">
      <button className="btn btn-ghost mb-4" onClick={back}><ArrowRight size={18} /> חזרה</button>
      <div className="text-center mb-6 anim-fade">
        <div className="text-5xl mb-1">{s?.emoji || '✨'}</div>
        <h1 className="text-3xl sm:text-4xl font-extrabold my-2">{state.profile.theme === 'cinema' ? <Title3D text={topic} /> : topic}</h1>
        <p className="muted text-sm">{s?.label}</p>
      </div>

      <ol className="relative space-y-6">
        {[1, 2, 3, 4].map((lvl) => {
          const unlocked = lvl <= t.unlocked;
          const stars = t.stars?.[lvl] || 0;
          const current = unlocked && !stars;
          const boss = lvl === 4;
          return (
            <li key={lvl} className={`flex ${lvl % 2 ? 'justify-start' : 'justify-end'}`}>
              <div className={`card p-4 w-[78%] flex items-center gap-3 ${current ? 'anim-pop' : ''}`} style={current ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 3px color-mix(in srgb, var(--primary) 35%, transparent)' } : undefined}>
                <span className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-extrabold shrink-0" style={{ background: unlocked ? (boss ? 'var(--danger)' : 'var(--primary)') : 'var(--track)', color: unlocked ? '#fff' : 'var(--muted)' }}>
                  {!unlocked ? <Lock size={20} /> : boss ? <Skull size={22} /> : lvl}
                </span>
                <div className="flex-1">
                  <div className="font-bold">{LEVEL_NAMES[lvl]}</div>
                  <div className="flex gap-0.5 mt-0.5" aria-label={`${stars} כוכבים`}>
                    {[1, 2, 3].map((i) => <Star key={i} size={16} fill={i <= stars ? 'var(--warn)' : 'none'} style={{ color: i <= stars ? 'var(--warn)' : 'var(--muted)' }} />)}
                  </div>
                </div>
                <button className={`btn ${current ? 'btn-primary' : 'btn-ghost'} !px-3`} disabled={!unlocked} onClick={() => play(lvl)} aria-label={`שחק ב${LEVEL_NAMES[lvl]}`}>
                  <Play size={16} /> {stars ? 'שוב' : 'שחק'}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-center text-sm muted mt-6">כל שלב שמסיימים פותח את הבא. בשלב הבוס צריך לפחות 60% כדי לנצח.</p>
    </main>
  );
}

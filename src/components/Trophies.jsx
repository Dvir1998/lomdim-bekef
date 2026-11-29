import { ArrowRight, Lock } from 'lucide-react';
import { AVATARS, BADGES, TITLES, playerLevel } from '../data/constants.js';
import { useStore } from '../lib/store.jsx';

export default function Trophies({ back }) {
  const { state, dispatch } = useStore();
  const { profile, coins, badges, titles, unlockedAvatars, stats, xp } = state;

  return (
    <main className="max-w-4xl mx-auto p-3 sm:p-5 space-y-5">
      <button className="btn btn-ghost" onClick={back}><ArrowRight size={18} /> חזרה</button>
      <h1 className="text-3xl font-extrabold">🏆 חדר הפרסים</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[['רמה', playerLevel(xp).level], ['שלבים', stats.questsDone], ['בוסים', stats.bosses], ['רצף שיא', stats.bestStreak]].map(([l, v]) => (
          <div key={l} className="card p-4 text-center"><div className="text-2xl font-extrabold">{v}</div><div className="text-xs muted">{l}</div></div>
        ))}
      </div>

      <section>
        <h2 className="font-bold mb-2">תגים ({badges.length}/{BADGES.length})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {BADGES.map((b) => {
            const on = badges.includes(b.id);
            return (
              <div key={b.id} className="card p-3 text-center" style={on ? undefined : { opacity: 0.45 }}>
                <div className="text-4xl mb-1" style={on ? undefined : { filter: 'grayscale(1)' }}>{b.e}</div>
                <div className="font-bold text-sm">{b.label}</div>
                <div className="text-[11px] muted">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-bold mb-2">תארים</h2>
        <div className="flex flex-wrap gap-2">
          {TITLES.map((t) => {
            const on = titles.includes(t.id);
            return (
              <button key={t.id} className={`chip ${profile.title === t.id ? 'chip-on' : ''}`} disabled={!on} style={on ? undefined : { opacity: 0.4 }} onClick={() => dispatch({ type: 'UPDATE_PROFILE', patch: { title: t.id } })}>
                {!on && <Lock size={12} className="inline ml-1" />}{t.label}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-bold mb-2">דמויות <span className="muted text-sm font-normal">· יש לך {coins} 🪙</span></h2>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {profile.photo && (
            <button className={`select-card text-center !p-3 ${profile.avatar === 'photo' ? 'on' : ''}`} onClick={() => dispatch({ type: 'UPDATE_PROFILE', patch: { avatar: 'photo' } })}>
              <img src={profile.photo} alt="" className="w-10 h-10 rounded-full object-cover mx-auto" />
              <div className="text-xs mt-1 font-bold">{profile.avatar === 'photo' ? 'פעיל' : 'התמונה שלי'}</div>
            </button>
          )}
          {AVATARS.map((a) => {
            const owned = unlockedAvatars.includes(a.id);
            const active = profile.avatar === a.id;
            return (
              <button
                key={a.id}
                className={`select-card text-center !p-3 ${active ? 'on' : ''}`}
                disabled={!owned && coins < a.cost}
                style={!owned && coins < a.cost ? { opacity: 0.5 } : undefined}
                onClick={() => (owned ? dispatch({ type: 'UPDATE_PROFILE', patch: { avatar: a.id } }) : dispatch({ type: 'BUY_AVATAR', id: a.id }))}
                aria-label={owned ? `בחר דמות` : `קנה דמות ב-${a.cost} מטבעות`}
              >
                <div className="text-4xl">{a.e}</div>
                <div className="text-xs mt-1 font-bold">{active ? 'פעיל' : owned ? 'בחר' : `${a.cost} 🪙`}</div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

import { ArrowLeft, Home, Map, RefreshCw, Star } from 'lucide-react';
import { BADGES, TITLES, TONE_LINES, XP } from '../data/constants.js';
import { useStore } from '../lib/store.jsx';
import { useEffect } from 'react';
import { Confetti } from './ui.jsx';
import { GuideSay } from './Guide.jsx';
import { play } from '../lib/sound.js';
import { Title3D } from './Stage.jsx';

export default function QuestComplete({ level, nextLevel, replay, toMap, toHome }) {
  const { state } = useStore();
  const r = state.lastResult;
  const tone = state.profile.tone;
  useEffect(() => { if (r) play(r.isBoss && !r.bossWon ? 'boss' : 'win'); }, [r]);
  if (!r) return null;
  const lost = r.isBoss && !r.bossWon;
  const total = r.questXp + r.xpGain;
  const pct = Math.round(r.accuracy * 100);

  return (
    <main className="max-w-lg mx-auto p-3 sm:p-5">
      {!lost && !state.profile.focus && <Confetti />}
      <div className="card p-6 text-center anim-pop">
        <div className="text-6xl mb-2">{r.isBoss && r.bossWon && !state.profile.focus ? <span className="relative inline-block w-16 h-16"><span className="boss-explode absolute inset-0">🐲</span><span className="anim-pop absolute inset-0" style={{ animationDelay: '1.1s' }}>👑</span></span> : lost ? '🐲' : r.isBoss ? '👑' : r.perfect ? '💯' : '🎉'}</div>
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{state.profile.theme === 'cinema' ? <Title3D text={lost ? 'הבוס שרד הפעם...' : r.isBoss ? 'ניצחת את הבוס!' : 'השלב הושלם!'} /> : lost ? 'הבוס שרד הפעם...' : r.isBoss ? 'ניצחת את הבוס!' : 'השלב הושלם!'}</h1>
        <GuideSay tone={tone} mood={lost ? 'sad' : 'happy'} className="text-right mb-4"><p>{lost ? 'צריך 60% כדי לנצח. עכשיו אתה כבר מכיר את הטריקים שלו, אז עוד ניסיון אחד ונראה מי צוחק אחרון.' : TONE_LINES[tone]?.done}</p></GuideSay>

        <div className="flex justify-center gap-1 mb-5" aria-label={`${r.stars} כוכבים`}>
          {[1, 2, 3].map((i) => <Star key={i} size={38} className={i <= r.stars ? 'anim-pop' : ''} style={{ animationDelay: `${i * 150}ms`, color: i <= r.stars ? 'var(--warn)' : 'var(--muted)' }} fill={i <= r.stars ? 'var(--warn)' : 'none'} />)}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-5">
          <Stat label="דיוק" value={`${pct}%`} />
          <Stat label="XP" value={`+${total}`} />
          <Stat label="מטבעות" value={`+${r.coinGain} 🪙`} />
        </div>
        {r.perfect && <p className="text-sm mb-2">בונוס שלמות: +{XP.perfect} XP 💯</p>}
        <p className="text-sm mb-4">🔥 רצף יומי: {r.streak} {r.streak === 1 ? 'יום' : 'ימים'}</p>

        {(r.newBadges.length > 0 || r.newTitles.length > 0) && (
          <div className="card p-3 mb-5 text-right" style={{ borderColor: 'var(--accent)' }}>
            <p className="font-bold mb-2">פתחת משהו חדש! 🎁</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {r.newBadges.map((id, k) => { const b = BADGES.find((x) => x.id === id); return (
                <div key={id} className="flip-card w-28"><div className="flip-inner card p-3 text-center" style={{ animationDelay: `${0.4 + k * 0.35}s` }}>
                  <div className="text-4xl">{b.e}</div><div className="font-bold text-sm">{b.label}</div><div className="text-[11px] muted">{b.desc}</div>
                </div></div>
              ); })}
            </div>
            {r.newTitles.map((id) => <p key={id} className="mt-2">🏷️ תואר חדש: <b>{TITLES.find((x) => x.id === id)?.label}</b> (אפשר לבחור בחדר הפרסים)</p>)}
          </div>
        )}

        <div className="flex flex-col gap-2">
          {lost ? (
            <button className="btn btn-primary text-lg" onClick={replay}><RefreshCw size={18} /> נלחמים שוב בבוס</button>
          ) : level < 4 ? (
            <button className="btn btn-primary text-lg" onClick={nextLevel}>לשלב הבא <ArrowLeft size={18} /></button>
          ) : null}
          <div className="flex gap-2">
            <button className="btn btn-ghost flex-1" onClick={toMap}><Map size={18} /> מפת השלבים</button>
            <button className="btn btn-ghost flex-1" onClick={toHome}><Home size={18} /> בית</button>
          </div>
        </div>
      </div>
    </main>
  );
}

const Stat = ({ label, value }) => (
  <div className="rounded-xl p-3" style={{ background: 'var(--track)' }}>
    <div className="text-xl font-extrabold">{value}</div>
    <div className="text-xs muted">{label}</div>
  </div>
);

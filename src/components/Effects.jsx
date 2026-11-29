import { useEffect } from 'react';
import { Avatar } from './ui.jsx';

// Theme-specific "correct answer" burst. Rendered only outside focus mode.
const POW = ['בום!', 'POW!', 'יש!', 'WOW!', 'בול!'];
export function HitFX({ theme, n }) {
  if (theme === 'cinema')
    return (
      <div className="fx-layer decor" aria-hidden key={n}>
        <span className="fx-ring" style={{ borderColor: '#ffc44d', boxShadow: '0 0 30px #ffb020, inset 0 0 20px #ffb020' }} />
        <svg className="fx-pow" viewBox="0 0 200 200" width="190" height="190" style={{ filter: 'drop-shadow(0 6px 0 #0a1433) drop-shadow(0 0 18px rgba(255,190,60,.7))' }}>
          <defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c2" /><stop offset=".5" stopColor="#ffd34d" /><stop offset="1" stopColor="#ff9f0a" /></linearGradient></defs>
          <polygon points="100,8 124,72 192,74 138,114 158,182 100,142 42,182 62,114 8,74 76,72" fill="url(#gold)" stroke="#13235a" strokeWidth="8" strokeLinejoin="round" />
          <text x="100" y="122" textAnchor="middle" fontSize="38" fontWeight="900" fill="#13235a" style={{ fontFamily: 'Rubik, sans-serif' }}>{POW[n % POW.length]}</text>
        </svg>
      </div>
    );
  if (theme === 'pop')
    return (
      <div className="fx-layer decor" aria-hidden key={n}>
        <svg className="fx-pow" viewBox="0 0 200 200" width="220" height="220">
          <polygon points="100,5 118,62 178,40 140,90 196,118 134,124 150,186 100,146 50,186 66,124 4,118 60,90 22,40 82,62" fill="#ffd60a" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
          <text x="100" y="116" textAnchor="middle" fontSize="40" fontWeight="900" fill="#ff3d68" stroke="#111" strokeWidth="2" style={{ fontFamily: 'Rubik, sans-serif' }}>{POW[n % POW.length]}</text>
        </svg>
      </div>
    );
  if (theme === 'cyber')
    return (
      <div className="fx-layer decor" aria-hidden key={n}>
        <span className="fx-ring" /><span className="fx-ring fx-ring2" />
        <span className="fx-glitch">ACCESS GRANTED</span>
      </div>
    );
  return (
    <div className="fx-layer decor" aria-hidden key={n}>
      <span className="fx-ripple" /><span className="fx-ripple fx-ripple2" /><span className="fx-ripple fx-ripple3" />
      <span className="fx-leaf">🌿</span>
    </div>
  );
}

export function ComboBadge({ combo, bonus }) {
  if (combo < 3) return null;
  return (
    <div className="combo-badge anim-pop" key={combo} role="status">
      🔥 קומבו x{combo}! <span className="text-sm">+{bonus} XP</span>
    </div>
  );
}

export function BossBar({ hp, max, hit }) {
  const pct = Math.max(0, (hp / max) * 100);
  return (
    <div className="card p-3 mb-3 flex items-center gap-3" style={{ borderColor: 'var(--danger)' }}>
      <span key={hit} className={`text-5xl leading-none ${hit ? 'boss-hit' : 'boss-idle'}`} aria-hidden>{hp <= 0 ? '💀' : '🐲'}</span>
      <div className="flex-1">
        <div className="flex justify-between text-sm font-bold mb-1"><span>הבוס</span><span>{Math.max(0, hp)}/{max} ❤️</span></div>
        <div className="bar" style={{ height: 14 }}><span style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #ef4444, #f97316)' }} /></div>
      </div>
    </div>
  );
}

export function LevelUpOverlay({ level, profile, onClose, focus }) {
  useEffect(() => { const t = setTimeout(onClose, focus ? 2200 : 3000); return () => clearTimeout(t); }, [onClose, focus]);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" onClick={onClose} role="dialog" aria-label={`עלית לרמה ${level}`}>
      {!focus && <div className="levelup-rays decor" aria-hidden />}
      <div className="card p-8 text-center relative anim-pop" style={{ background: 'var(--card-solid)' }}>
        <div className="flex justify-center mb-3"><span className={focus ? '' : 'levelup-avatar'}><Avatar profile={profile} size={84} /></span></div>
        <p className="muted text-sm">עלית רמה!</p>
        <p className="text-5xl font-extrabold my-1" style={{ color: 'var(--primary)' }}>רמה {level}</p>
        <p className="font-semibold">⭐ כל הכבוד, ממשיכים לטפס ⭐</p>
      </div>
    </div>
  );
}

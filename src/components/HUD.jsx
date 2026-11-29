import { Flame, Home, Settings, Trophy, Volume2, VolumeX } from 'lucide-react';
import { GUIDES } from '../data/characters.js';
import { TITLES, TONES, playerLevel } from '../data/constants.js';
import { useStore } from '../lib/store.jsx';
import { Avatar, Bar, displayName } from './ui.jsx';

export default function HUD({ go, openSettings, xpPop }) {
  const { state, dispatch } = useStore();
  const { profile, xp, coins, streak } = state;
  const lv = playerLevel(xp);
  const title = TITLES.find((t) => t.id === profile.title)?.label || '';
  const today = new Date().toLocaleDateString('en-CA');
  const streakAlive = streak.last === today || streak.last === (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('en-CA'); })();

  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="card max-w-5xl mx-auto px-3 py-2 flex items-center gap-3">
        <button onClick={() => go('home')} className="flex items-center gap-2 shrink-0" aria-label="למסך הבית">
          <Avatar profile={profile} size={38} />
          <span className="hidden sm:block text-right leading-tight">
            <span className="font-bold block">{displayName(profile)}</span>
            <span className="text-xs muted">{title}</span>
          </span>
        </button>

        <div className="flex-1 min-w-0 relative">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-bold">רמה {lv.level}</span>
            <span className="muted">{lv.into}/{lv.need} XP</span>
          </div>
          <Bar value={lv.into} max={lv.need} label="התקדמות XP" />
          {xpPop > 0 && !profile.focus && <span key={xpPop + Math.random()} className="anim-float absolute -top-2 left-2 font-extrabold" style={{ color: 'var(--success)' }}>+{xpPop} XP</span>}
        </div>

        <div className="flex items-center gap-1 sm:gap-3 shrink-0 text-sm font-bold">
          <span className="flex items-center gap-1" title="רצף יומי">
            <Flame size={18} style={{ color: streakAlive && streak.count ? 'var(--warn)' : 'var(--muted)' }} />
            {streakAlive ? streak.count : 0}
          </span>
          <span className="flex items-center gap-1" title="מטבעות">🪙 {coins}</span>
        </div>

        <select
          className="hidden md:block input !w-auto !py-1.5 !px-2 text-sm"
          value={profile.tone}
          onChange={(e) => dispatch({ type: 'UPDATE_PROFILE', patch: { tone: e.target.value, guide: GUIDES.find((g) => g.tone === e.target.value)?.id } })}
          aria-label="החלפת מדריך"
          title="החלפת טון"
        >
          {GUIDES.map((g) => <option key={g.id} value={g.tone}>{g.name} · {TONES.find((t) => t.id === g.tone)?.label}</option>)}
        </select>

        <nav className="flex items-center gap-1 shrink-0">
          <button className="btn btn-ghost !p-2 !min-h-0 hidden sm:inline-flex" onClick={() => go('home')} aria-label="בית"><Home size={20} /></button>
          <button className="btn btn-ghost !p-2 !min-h-0 hidden sm:inline-flex" onClick={() => dispatch({ type: 'SETTINGS', patch: { sound: state.settings?.sound === false } })} aria-label={state.settings?.sound === false ? 'הפעל צלילים' : 'השתק צלילים'}>{state.settings?.sound === false ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
          <button className="btn btn-ghost !p-2 !min-h-0" onClick={() => go('trophies')} aria-label="חדר הפרסים"><Trophy size={20} /></button>
          <button className="btn btn-ghost !p-2 !min-h-0" onClick={openSettings} aria-label="הגדרות"><Settings size={20} /></button>
        </nav>
      </div>
    </header>
  );
}

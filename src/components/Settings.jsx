import { useState } from 'react';
import { Brain, RotateCcw } from 'lucide-react';
import { GRADES, PACES, THEMES, TONES } from '../data/constants.js';
import { useStore } from '../lib/store.jsx';
import { Modal, Section } from './ui.jsx';
import AvatarPicker from './AvatarPicker.jsx';
import { GUIDES } from '../data/characters.js';

export default function Settings({ onClose }) {
  const { state, dispatch } = useStore();
  const { profile } = state;
  const [confirmReset, setConfirmReset] = useState(false);
  const up = (patch) => dispatch({ type: 'UPDATE_PROFILE', patch });

  return (
    <Modal title="הגדרות" onClose={onClose}>
      <Section title="המדריך שלך (סגנון הלימוד)">
        <div className="grid grid-cols-5 gap-2">
          {GUIDES.map((g) => (
            <button key={g.id} className={`select-card !p-1.5 text-center ${profile.tone === g.tone ? 'on' : ''}`} onClick={() => up({ tone: g.tone, guide: g.id })} aria-pressed={profile.tone === g.tone}>
              <img src={g.img} alt="" className="guide-face w-12 h-12 mx-auto" style={{ '--c': g.color }} />
              <div className="text-xs font-bold mt-1">{g.name}</div>
              <div className="text-[10px] muted leading-tight">{TONES.find((t) => t.id === g.tone)?.label}</div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="עיצוב">
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t) => <button key={t.id} className={`chip ${profile.theme === t.id ? 'chip-on' : ''}`} onClick={() => up({ theme: t.id })}>{t.emoji} {t.label}</button>)}
        </div>
      </Section>

      <Section title="קצב ורמה">
        <div className="flex flex-wrap gap-2 mb-2">
          {PACES.map((t) => <button key={t.id} className={`chip ${profile.pace === t.id ? 'chip-on' : ''}`} onClick={() => up({ pace: t.id })}>{t.emoji} {t.label}</button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {GRADES.map((t) => <button key={t.id} className={`chip ${profile.grade === t.id ? 'chip-on' : ''}`} onClick={() => up({ grade: t.id })}>{t.label}</button>)}
        </div>
      </Section>

      <Section title="מצב קשב וריכוז">
        <button className={`select-card w-full flex items-center gap-3 ${profile.focus ? 'on' : ''}`} onClick={() => up({ focus: !profile.focus })} role="switch" aria-checked={profile.focus}>
          <Brain size={22} style={{ color: 'var(--accent)' }} />
          <span className="flex-1">{profile.focus ? 'פעיל: טקסט גדול, בלי אנימציות, הסבר אחד בכל פעם' : 'כבוי'}</span>
          <span className="font-bold">{profile.focus ? 'ON' : 'OFF'}</span>
        </button>
      </Section>

      <Section title="שם">
        <input className="input" value={profile.name} maxLength={20} onChange={(e) => up({ name: e.target.value })} />
      </Section>

      <Section title="דמות, תמונה וכינוי">
        <AvatarPicker value={profile} onChange={up} owned={state.unlockedAvatars} />
      </Section>

      <Section title="איפוס">
        {!confirmReset ? (
          <button className="btn btn-ghost" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> איפוס כל ההתקדמות</button>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm">בטוח? כל ה-XP, הפרסים וההתקדמות יימחקו.</span>
            <button className="btn" style={{ background: 'var(--danger)', color: '#fff' }} onClick={() => { dispatch({ type: 'RESET' }); onClose(); }}>כן, אפס</button>
            <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>ביטול</button>
          </div>
        )}
      </Section>
    </Modal>
  );
}

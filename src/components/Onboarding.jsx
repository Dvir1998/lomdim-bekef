import { useState } from 'react';
import { ArrowLeft, ArrowRight, Brain, Sparkles } from 'lucide-react';
import { GRADES, PACES, THEMES } from '../data/constants.js';
import { useStore } from '../lib/store.jsx';
import { Bar } from './ui.jsx';
import AvatarPicker from './AvatarPicker.jsx';
import CharacterSelect from './CharacterSelect.jsx';
import { guideById } from '../data/characters.js';

const STEPS = ['מי אתה?', 'איך נוח לך ללמוד?', 'בחר מדריך', 'בחר עיצוב'];

export default function Onboarding({ preview, setPreview, onExit }) {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [p, setP] = useState({ name: '', grade: '', avatar: 'fox', photo: null, nickname: '', pace: '', focus: false, tone: '', guide: '', theme: preview.theme });
  const set = (patch) => {
    setP((x) => ({ ...x, ...patch }));
    if (patch.theme || patch.focus !== undefined) setPreview((x) => ({ ...x, ...patch }));
  };
  const valid = [p.name.trim().length >= 2 && p.grade, p.pace, p.tone, p.theme][step];
  const next = () => (step < 3 ? setStep(step + 1) : dispatch({ type: 'ONBOARD', profile: { ...p, name: p.name.trim(), nickname: p.nickname.trim() } }));

  if (step === 2)
    return <CharacterSelect value={p.guide} onChange={(id) => set({ guide: id, tone: guideById(id).tone })} onConfirm={() => setStep(3)} onBack={() => setStep(1)} />;

  return (
    <div className="min-h-full flex items-center justify-center p-4">
      <div className="card w-full max-w-xl p-5 sm:p-8 anim-fade">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={22} style={{ color: 'var(--primary)' }} />
          <h1 className="text-2xl sm:text-3xl font-extrabold">לומדים בכיף</h1>
        </div>
        <p className="muted mb-4">שלב {step + 1} מתוך 4: {STEPS[step]}</p>
        <Bar value={step + 1} max={4} label="התקדמות בהרשמה" />

        <div className="mt-6 min-h-[320px]">
          {step === 0 && (
            <div className="space-y-5 anim-fade">
              <label className="block">
                <span className="font-semibold block mb-2">איך קוראים לך?</span>
                <input className="input" value={p.name} maxLength={20} placeholder="השם שלך" onChange={(e) => set({ name: e.target.value })} autoFocus />
              </label>
              <div>
                <span className="font-semibold block mb-2">באיזו שכבה אתה?</span>
                <div className="grid grid-cols-3 gap-2">
                  {GRADES.map((g) => (
                    <button key={g.id} className={`select-card text-center ${p.grade === g.id ? 'on' : ''}`} onClick={() => set({ grade: g.id })} aria-pressed={p.grade === g.id}>
                      <div className="font-bold">{g.label}</div>
                      <div className="text-xs muted">{g.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold block mb-2">בחר דמות או העלה תמונה שלך</span>
                <AvatarPicker value={p} onChange={set} />
                <p className="text-xs muted mt-2">עוד דמויות נפתחות בחדר הפרסים עם מטבעות שתרוויח 🪙</p>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5 anim-fade">
              <div>
                <span className="font-semibold block mb-2">מה ההרגשה שלך עם לימודים?</span>
                <div className="space-y-2">
                  {PACES.map((x) => (
                    <button key={x.id} className={`select-card w-full flex items-center gap-3 ${p.pace === x.id ? 'on' : ''}`} onClick={() => set({ pace: x.id })} aria-pressed={p.pace === x.id}>
                      <span className="text-2xl">{x.emoji}</span>
                      <span className="font-semibold">{x.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button className={`select-card w-full flex items-start gap-3 ${p.focus ? 'on' : ''}`} onClick={() => set({ focus: !p.focus })} role="switch" aria-checked={p.focus}>
                <Brain size={26} style={{ color: 'var(--accent)' }} className="shrink-0 mt-1" />
                <span className="flex-1">
                  <span className="font-bold block">מצב קשב וריכוז {p.focus ? '✓ פעיל' : ''}</span>
                  <span className="text-sm muted">פחות הסחות, טקסט גדול ומרווח, הסבר אחד בכל פעם, טיימר רגוע וכפתור "הקרא לי". מתאים למי שקל לו להתפזר.</span>
                </span>
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2 anim-fade">
              <span className="font-semibold block mb-1">איך המשחק ייראה? (הכול משתנה מתי שתרצה)</span>
              {THEMES.map((t) => (
                <button key={t.id} className={`select-card w-full flex items-center gap-3 ${p.theme === t.id ? 'on' : ''}`} onClick={() => set({ theme: t.id })} aria-pressed={p.theme === t.id}>
                  <span className="flex -space-x-2 space-x-reverse shrink-0">
                    {t.swatch.map((c) => <span key={c} className="w-7 h-7 rounded-full border-2 border-white/70" style={{ background: c }} />)}
                  </span>
                  <span>
                    <span className="font-bold block">{t.emoji} {t.label}</span>
                    <span className="text-sm muted">{t.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-between mt-6 gap-3">
          <button className="btn btn-ghost" onClick={() => (step === 0 ? onExit?.() : setStep(step - 1))}>
            <ArrowRight size={18} /> הקודם
          </button>
          <button className="btn btn-primary flex-1 sm:flex-none" onClick={next} disabled={!valid}>
            {step < 3 ? 'הבא' : 'יאללה, מתחילים!'} <ArrowLeft size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

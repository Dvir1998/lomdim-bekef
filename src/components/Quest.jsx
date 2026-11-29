import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Flag, Lightbulb, Volume2, VolumeX, X } from 'lucide-react';
import { LEVEL_NAMES, TONE_LINES, XP } from '../data/constants.js';
import { buildQuest, packById } from '../content/index.js';
import { useStore } from '../lib/store.jsx';
import { onVoicesReady, speak, stopSpeaking, ttsStatus } from '../lib/tts.js';
import FocusTimer from './FocusTimer.jsx';
import { BlankSentence, MatchGame, OrderGame, SortGame } from './Games.jsx';
import { BossBar, ComboBadge, HitFX } from './Effects.jsx';
import { Bar, RichText, bidi } from './ui.jsx';
import { GuideSay } from './Guide.jsx';
import { play } from '../lib/sound.js';

const GAME_TYPES = ['match', 'order', 'sort'];

export default function Quest({ packId, level, gainXp, onDone, exit }) {
  const { state, dispatch } = useStore();
  const { profile } = state;
  const pack = packById(packId);
  const [quest] = useState(() => buildQuest(pack, level, profile.tone));
  const [phase, setPhase] = useState(quest.recap ? 'recap' : 'lesson');
  const questXp = useRef(0);

  useEffect(() => () => stopSpeaking(), []);
  const award = (n) => { questXp.current += n; gainXp(n); };

  return (
    <main className="max-w-2xl mx-auto p-3 sm:p-5">
      <div className="flex items-center gap-2 mb-4">
        <button className="btn btn-ghost !p-2 !min-h-0" onClick={exit} aria-label="יציאה מהשלב"><X size={20} /></button>
        <div className="flex-1 min-w-0">
          <div className="font-bold truncate">{quest.title}</div>
          <div className="text-xs muted">{LEVEL_NAMES[level]}</div>
        </div>
        {profile.focus && <FocusTimer />}
      </div>

      {phase === 'recap' && <Recap tone={profile.tone} quest={quest} onFull={() => setPhase('lesson')} onGo={() => { award(XP.lesson); setPhase('challenge'); }} boss={level === 4} />}
      {phase === 'lesson' && <Lesson tone={profile.tone} quest={quest} focus={profile.focus} onFinish={() => { award(XP.lesson); setPhase('challenge'); }} />}
      {phase === 'challenge' && (
        <Challenge
          quest={quest}
          boss={level === 4}
          tone={profile.tone}
          theme={profile.theme}
          focus={profile.focus}
          award={award}
          report={(q) => dispatch({ type: 'REPORT', report: { packId, level, prompt: q.prompt, type: q.type } })}
          onFinish={({ accuracy, combo, games }) => {
            dispatch({ type: 'COMPLETE_QUEST', packId, subjectId: pack.subject, topic: pack.title, level, accuracy, combo, games, questXp: questXp.current });
            onDone();
          }}
        />
      )}
    </main>
  );
}

function ReadAloud({ text }) {
  const [status, setStatus] = useState(ttsStatus());
  const [playing, setPlaying] = useState(false);
  useEffect(() => onVoicesReady(setStatus), []);
  if (status === 'none') return null;
  const toggle = () => {
    if (playing) { stopSpeaking(); setPlaying(false); return; }
    if (speak(text, { onEnd: () => setPlaying(false) })) setPlaying(true);
  };
  return (
    <span className="inline-flex flex-col items-start">
      <button className="btn btn-ghost !py-1.5 !px-3 !min-h-0 text-sm" onClick={toggle} aria-pressed={playing}>
        {playing ? <VolumeX size={16} /> : <Volume2 size={16} />} {playing ? 'עצור' : 'הקרא לי'}
      </button>
      {status === 'no-hebrew' && <span className="text-[11px] muted mt-1">לא נמצא קול עברי במכשיר. נסו בכרום או בטלפון.</span>}
    </span>
  );
}

function Recap({ quest, onFull, onGo, boss, tone }) {
  return (
    <div className="space-y-4 anim-fade">
      <div className="card p-5">
        <GuideSay tone={tone} className="mb-3"><p className="font-bold">{boss ? '🐲 הבוס מחכה. תזכורת מהירה לפני הקרב:' : '⚡ תזכורת מהירה לפני שממשיכים:'}</p></GuideSay>
        <ul className="space-y-1 mb-3">{quest.chunks.map((c) => <li key={c.heading}>✔️ {c.heading}</li>)}</ul>
        <p className="lesson-text">💡 <RichText text={quest.keyTakeaway} /></p>
        <button className="text-sm underline muted mt-3" onClick={onFull}>להראות את השיעור המלא</button>
      </div>
      <button className="btn btn-primary w-full text-lg" onClick={onGo}>{boss ? 'לקרב! +10 XP' : 'יאללה למשימות! +10 XP'} <ArrowLeft size={18} /></button>
    </div>
  );
}

function Lesson({ quest, focus, onFinish, tone }) {
  const [i, setI] = useState(0);
  const chunks = quest.chunks;
  const all = [quest.intro, ...chunks.map((c) => `${c.heading}. ${c.body}`), quest.keyTakeaway].filter(Boolean).join('. ');

  if (focus) {
    const c = chunks[i];
    const last = i === chunks.length - 1;
    return (
      <div className="space-y-4">
        {i === 0 && quest.intro && <GuideSay tone={tone}><p className="lesson-text">{quest.intro}</p></GuideSay>}
        <div className="flex gap-1.5" aria-label={`חלק ${i + 1} מתוך ${chunks.length}`}>
          {chunks.map((_, k) => <span key={k} className="h-2 flex-1 rounded-full" style={{ background: k <= i ? 'var(--primary)' : 'var(--track)' }} />)}
        </div>
        <article className="card p-6">
          <h2 className="text-xl font-bold mb-3">{c.heading}</h2>
          <p className="lesson-text"><RichText text={c.body} /></p>
          <div className="mt-4"><ReadAloud text={`${c.heading}. ${c.body}`} /></div>
        </article>
        {last && quest.keyTakeaway && <div className="card p-4"><b>בשורה אחת: </b><RichText text={quest.keyTakeaway} className="lesson-text" /></div>}
        <button className="btn btn-primary w-full text-lg" onClick={() => (last ? onFinish() : setI(i + 1))}>
          {last ? 'מוכן לאתגר! +10 XP' : 'הבנתי, הבא'} <ArrowLeft size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 anim-fade">
      <div className="card p-5">
        {quest.intro && <GuideSay tone={tone} size={64}><p className="text-lg font-semibold">{quest.intro}</p></GuideSay>}
        <div className="mt-2"><ReadAloud text={all} /></div>
      </div>
      {chunks.map((c, k) => (
        <article key={k} className="card p-5 anim-fade" style={{ animationDelay: `${k * 90}ms` }}>
          <h2 className="text-lg font-bold mb-2">{c.heading}</h2>
          <p className="lesson-text leading-relaxed"><RichText text={c.body} /></p>
        </article>
      ))}
      {quest.keyTakeaway && <div className="card p-4" style={{ borderColor: 'var(--accent)' }}>💡 <b>בשורה אחת: </b><RichText text={quest.keyTakeaway} className="lesson-text" /></div>}
      <button className="btn btn-primary w-full text-lg" onClick={onFinish}>קראתי, יאללה לאתגר! +10 XP <ArrowLeft size={18} /></button>
    </div>
  );
}

const TYPE_LABEL = { mcq: 'שאלה אמריקאית', tf: 'נכון או לא נכון', fix: 'תקן את הטעות', blank: 'השלם את החסר', match: 'משחק התאמה', order: 'סדר נכון', sort: 'מיון לקבוצות' };
const TYPE_EMOJI = { mcq: '❓', tf: '⚖️', fix: '🛠️', blank: '🧩', match: '🔗', order: '🔢', sort: '🗂️' };

function Challenge({ quest, boss, tone, theme, focus, award, report, onFinish }) {
  const qs = quest.questions;
  const [i, setI] = useState(0);
  const [wrongs, setWrongs] = useState([]); // for choice questions
  const [status, setStatus] = useState('idle'); // idle | wrong | right | revealed
  const [fx, setFx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [comboBonus, setComboBonus] = useState(0);
  const maxHp = Math.ceil(qs.length * 0.6); // boss falls exactly at the 60% win threshold
  const [hp, setHp] = useState(maxHp);
  const [gotFirst, setGotFirst] = useState(true); // was the current task solved on the first try?
  const stats = useRef({ first: 0, counted: 0, bestCombo: 0, games: 0 });
  const lines = TONE_LINES[tone] || TONE_LINES.pro;
  const q = qs[i];
  const done = status === 'right' || status === 'revealed';
  const isGame = GAME_TYPES.includes(q.type);

  const win = (firstTry) => {
    let gain = firstTry ? XP.correctFirst : XP.correctRetry;
    if (firstTry) {
      stats.current.first++;
      const c = combo + 1;
      setCombo(c);
      stats.current.bestCombo = Math.max(stats.current.bestCombo, c);
      if (c >= 3) { const b = Math.min(15, 5 * (c - 2)); setComboBonus(b); gain += b; }
    } else setCombo(0);
    award(gain);
    play('right');
    setGotFirst(firstTry);
    setStatus('right');
    if (firstTry) setHp((h) => h - 1);
    setFx((n) => n + 1);
  };
  const lose = () => { setCombo(0); setStatus('revealed'); play('wrong'); };

  const pick = (idx) => {
    if (done || wrongs.includes(idx)) return;
    if (idx === q.correctIndex) return win(wrongs.length === 0);
    const w = [...wrongs, idx];
    setWrongs(w);
    if (w.length >= 2 || q.options.length - w.length <= 1) lose();
    else { setCombo(0); setStatus('wrong'); play('wrong'); }
  };

  const next = (skip = false) => {
    if (!skip) stats.current.counted++;
    if (isGame && status === 'right') stats.current.games++;
    if (i + 1 >= qs.length) {
      const s = stats.current;
      onFinish({ accuracy: s.counted ? s.first / s.counted : 1, combo: s.bestCombo, games: s.games });
      return;
    }
    setI(i + 1); setWrongs([]); setStatus('idle'); setGotFirst(true);
  };
  const flag = () => { report(q); next(true); };

  return (
    <div className="space-y-4">
      {boss && <BossBar hp={hp} max={maxHp} hit={fx} />}
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold whitespace-nowrap">משימה {i + 1}/{qs.length}</span>
        <div className="flex-1"><Bar value={i + (done ? 1 : 0)} max={qs.length} label="התקדמות באתגר" /></div>
        {combo >= 2 && <span className="text-sm font-extrabold" style={{ color: 'var(--warn)' }}>🔥x{combo}</span>}
      </div>

      <div key={i} className={`card p-5 sm:p-6 anim-fade ${status === 'wrong' ? 'anim-shake' : ''}`}>
        <div className="text-xs font-bold mb-2" style={{ color: 'var(--accent)' }}>{TYPE_EMOJI[q.type]} {TYPE_LABEL[q.type]}</div>
        <h2 className="q-text text-xl font-bold mb-4 leading-snug">
          {q.type === 'blank' ? <BlankSentence prompt={q.prompt} filled={done ? q.options[q.correctIndex] : null} /> : <RichText text={q.prompt} />}
        </h2>
        {focus && <div className="mb-3"><ReadAloud text={q.prompt.replace('___', 'משהו חסר')} /></div>}

        {q.type === 'match' && <MatchGame task={q} onWrong={() => { setCombo(0); setStatus('wrong'); play('wrong'); }} onDone={({ solved, firstTry }) => (solved ? win(firstTry) : lose())} />}
        {q.type === 'order' && <OrderGame task={q} onWrong={() => { setCombo(0); setStatus('wrong'); play('wrong'); }} onDone={({ solved, firstTry }) => (solved ? win(firstTry) : lose())} />}
        {q.type === 'sort' && <SortGame task={q} onWrong={() => { setCombo(0); setStatus('wrong'); play('wrong'); }} onDone={({ solved, firstTry }) => (solved ? win(firstTry) : lose())} />}

        {!isGame && (
          <div className={q.type === 'blank' ? 'flex flex-wrap gap-2' : `grid gap-2 ${q.type === 'tf' ? 'grid-cols-2' : ''}`}>
            {q.options.map((o, idx) => {
              const isRight = done && idx === q.correctIndex;
              const isWrong = wrongs.includes(idx);
              if (q.type === 'blank')
                return (
                  <button key={idx} className={`chip !px-4 !py-2 text-base ${isRight ? 'chip-on' : ''} ${isWrong ? 'option-wrong line-through' : ''}`} onClick={() => pick(idx)} disabled={done || isWrong} aria-label={`השלמה: ${o}`}>{bidi(o)}</button>
                );
              return (
                <button key={idx} className={`option q-text ${isRight ? 'option-right' : ''} ${isWrong ? 'option-wrong' : ''} ${q.type === 'tf' ? 'text-center font-bold' : ''}`} onClick={() => pick(idx)} disabled={done || isWrong} aria-label={`תשובה: ${o}`}>
                  <span className="flex items-center gap-2">
                    {isRight && <Check size={18} style={{ color: 'var(--success)' }} />}
                    {isWrong && <X size={18} style={{ color: 'var(--danger)' }} />}
                    <span className="flex-1">{bidi(o)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {status === 'wrong' && (
          <GuideSay tone={tone} mood="sad" moodKey={wrongs.length} className="mt-4 anim-fade">
            <div role="alert">
              <p className="font-semibold flex items-center gap-2"><Lightbulb size={18} style={{ color: 'var(--warn)' }} /> {lines.wrong}</p>
              <p className="mt-1">{q.hint}</p>
              <p className="text-sm muted mt-1">{isGame ? 'תקנו את מה שמסומן באדום ובדקו שוב 👆' : 'נסה שוב 👆'}</p>
            </div>
          </GuideSay>
        )}
        {status === 'right' && (
          <GuideSay tone={tone} mood="happy" moodKey={i} className="mt-4 anim-pop">
            <div role="status">
              <p className="font-bold">🎉 {q.praise} <span style={{ color: 'var(--success)' }}>+{gotFirst ? XP.correctFirst : XP.correctRetry} XP</span>{boss && gotFirst && <span> · ⚔️ פגיעה בבוס!</span>}</p>
              {q.explanation && <p className="mt-1 text-sm">{q.explanation}</p>}
            </div>
          </GuideSay>
        )}
        {status === 'revealed' && (
          <GuideSay tone={tone} className="mt-4 anim-fade">
            <div role="status">
              <p className="font-bold">לא נורא, ככה לומדים 💪 {isGame ? 'הפתרון הנכון מוצג למעלה.' : <>התשובה הנכונה: {bidi(q.options[q.correctIndex])}</>}</p>
              {q.explanation && <p className="mt-1 text-sm">{q.explanation}</p>}
            </div>
          </GuideSay>
        )}
      </div>

      {done && <button className="btn btn-primary w-full text-lg anim-fade" onClick={() => next()} autoFocus>{i + 1 >= qs.length ? 'לסיום השלב' : 'למשימה הבאה'} <ArrowLeft size={18} /></button>}
      <button className="text-xs muted underline mx-auto flex items-center gap-1" onClick={flag}><Flag size={12} /> נראה לי שיש טעות במשימה הזו (מדלג בלי הורדת ניקוד)</button>
      {!focus && fx > 0 && status === 'right' && <HitFX theme={theme} n={fx} />}
      {!focus && status === 'right' && gotFirst && <ComboBadge combo={combo} bonus={comboBonus} />}
    </div>
  );
}

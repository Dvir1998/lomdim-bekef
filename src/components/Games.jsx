import { useMemo, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { bidi } from './ui.jsx';

// Tap-based mini-games (no drag & drop: works on phones and for kids with motor/attention difficulties).
// Contract: onWrong() after the first failed check (parent shows the hint); onDone({ solved, firstTry }) when finished.

const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PAIR_COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#14b8a6', '#0ea5e9']; // no red/green: those mean wrong/right

function CheckButton({ disabled, onClick, done }) {
  if (done) return null;
  return <button className="btn btn-primary w-full mt-3" disabled={disabled} onClick={onClick}><Check size={18} /> בדוק</button>;
}

function useAttempts(onWrong, onDone) {
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const check = (allRight, reveal) => {
    if (allRight) { setDone(true); onDone({ solved: true, firstTry: tries === 0 }); return; }
    if (tries === 0) { setTries(1); onWrong(); return; }
    reveal(); setDone(true); onDone({ solved: false, firstTry: false });
  };
  return { tries, done, check };
}

/* ───────── התאמה ───────── */
export function MatchGame({ task, onWrong, onDone }) {
  const rights = useMemo(() => shuffle(task.pairs.map((p, i) => ({ text: p.right, i }))), [task]);
  const [sel, setSel] = useState(null); // selected left index
  const [links, setLinks] = useState({}); // left index → right original index
  const [bad, setBad] = useState([]);
  const { done, check } = useAttempts(onWrong, onDone);
  const pairNo = (li) => Object.keys(links).map(Number).sort((a, b) => a - b).indexOf(li);
  const colorOf = (li) => PAIR_COLORS[pairNo(li) % PAIR_COLORS.length];
  const Tag = ({ li }) => <span aria-hidden className="inline-flex w-5 h-5 rounded-full text-[11px] font-bold text-white items-center justify-center ml-1 shrink-0" style={{ background: colorOf(li) }}>{pairNo(li) + 1}</span>;
  const leftFor = (ri) => Number(Object.keys(links).find((k) => links[k] === ri));

  const tapLeft = (i) => { if (done) return; if (links[i] !== undefined) { const n = { ...links }; delete n[i]; setLinks(n); setBad(bad.filter((b) => b !== i)); } setSel(sel === i ? null : i); };
  const tapRight = (ri) => {
    if (done) return;
    const owner = Object.keys(links).find((k) => links[k] === ri);
    if (owner !== undefined && sel === null) { const n = { ...links }; delete n[owner]; setLinks(n); setBad(bad.filter((b) => b !== Number(owner))); return; }
    if (sel === null) return;
    const n = { ...links };
    if (owner !== undefined) delete n[owner];
    n[sel] = ri; setLinks(n); setSel(null); setBad(bad.filter((b) => b !== sel));
  };
  const onCheck = () => {
    const wrong = Object.keys(links).map(Number).filter((k) => links[k] !== k);
    if (!wrong.length) return check(true);
    setBad(wrong);
    check(false, () => { setLinks(Object.fromEntries(task.pairs.map((_, i) => [i, i]))); setBad([]); });
  };
  const all = Object.keys(links).length === task.pairs.length;

  return (
    <div>
      <p className="text-sm muted mb-2">נגעו במושג ואז בהתאמה שלו. נגיעה בזוג מחברת מחדש.</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          {task.pairs.map((p, i) => {
            const linked = links[i] !== undefined;
            return (
              <button key={i} className={`option !min-h-[48px] text-sm ${bad.includes(i) ? 'option-wrong' : ''} ${done ? 'option-right' : ''}`} onClick={() => tapLeft(i)} aria-pressed={sel === i}
                style={{ ...(sel === i ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 3px color-mix(in srgb, var(--primary) 30%, transparent)' } : {}), ...(linked && !done && !bad.includes(i) ? { borderColor: colorOf(i), borderInlineStartWidth: 8 } : {}) }}>
                <span className="flex items-center">{linked && !done && <Tag li={i} />}{bidi(p.left)}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {rights.map((r) => {
            const li = leftFor(r.i);
            const linked = !Number.isNaN(li);
            return (
              <button key={r.i} className={`option !min-h-[48px] text-sm ${linked && bad.includes(li) ? 'option-wrong' : ''} ${done ? 'option-right' : ''}`} onClick={() => tapRight(r.i)}
                style={linked && !done && !bad.includes(li) ? { borderColor: colorOf(li), borderInlineEndWidth: 8 } : undefined}>
                <span className="flex items-center">{linked && !done && <Tag li={li} />}{bidi(r.text)}</span>
              </button>
            );
          })}
        </div>
      </div>
      <CheckButton disabled={!all} onClick={onCheck} done={done} />
    </div>
  );
}

/* ───────── סדר נכון ───────── */
export function OrderGame({ task, onWrong, onDone }) {
  const pool0 = useMemo(() => { let s; do { s = shuffle(task.items); } while (task.items.length > 1 && s.every((x, i) => x === task.items[i])); return s; }, [task]);
  const [seq, setSeq] = useState([]);
  const [marks, setMarks] = useState(null); // array of booleans after a failed check
  const { done, check } = useAttempts(onWrong, onDone);
  const pool = pool0.filter((x) => !seq.includes(x));

  const add = (x) => { if (!done) { setSeq([...seq, x]); setMarks(null); } };
  const remove = (x) => { if (!done) { setSeq(seq.filter((y) => y !== x)); setMarks(null); } };
  const onCheck = () => {
    const m = seq.map((x, i) => x === task.items[i]);
    if (m.every(Boolean)) return check(true);
    setMarks(m);
    check(false, () => { setSeq(task.items); setMarks(null); });
  };

  return (
    <div>
      <p className="text-sm muted mb-2">נגעו בפריטים לפי הסדר הנכון. נגיעה בפריט שכבר נבחר מחזירה אותו.</p>
      <ol className="space-y-2 mb-3">
        {task.items.map((_, i) => {
          const x = seq[i];
          const st = done ? 'option-right' : marks ? (marks[i] ? 'option-right' : 'option-wrong') : '';
          return (
            <li key={i} className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0" style={{ background: 'var(--track)' }}>{i + 1}</span>
              {x ? <button className={`option !min-h-[44px] flex-1 anim-pop ${st}`} onClick={() => remove(x)}>{bidi(x)}</button>
                : <span className="flex-1 h-11 rounded-xl border-2 border-dashed" style={{ borderColor: 'var(--border)' }} />}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        {pool.map((x) => <button key={x} className="chip" onClick={() => add(x)}>{bidi(x)}</button>)}
      </div>
      {!done && seq.length > 0 && <button className="text-xs muted underline mt-2 flex items-center gap-1" onClick={() => { setSeq([]); setMarks(null); }}><RotateCcw size={12} /> להתחיל מחדש</button>}
      <CheckButton disabled={seq.length !== task.items.length} onClick={onCheck} done={done} />
    </div>
  );
}

/* ───────── מיון לקבוצות ───────── */
export function SortGame({ task, onWrong, onDone }) {
  const items = useMemo(() => shuffle(task.sortItems), [task]);
  const [ans, setAns] = useState({}); // text → group
  const [bad, setBad] = useState([]);
  const { done, check } = useAttempts(onWrong, onDone);
  const set = (text, g) => { if (!done) { setAns({ ...ans, [text]: g }); setBad(bad.filter((b) => b !== text)); } };
  const onCheck = () => {
    const wrong = items.filter((x) => ans[x.text] !== x.group).map((x) => x.text);
    if (!wrong.length) return check(true);
    setBad(wrong);
    check(false, () => { setAns(Object.fromEntries(items.map((x) => [x.text, x.group]))); setBad([]); });
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 mb-3 text-center font-bold text-sm">
        {task.groups.map((g, gi) => <div key={g} className="rounded-xl p-2" style={{ background: gi ? 'color-mix(in srgb, var(--accent) 18%, transparent)' : 'color-mix(in srgb, var(--primary) 18%, transparent)' }}>{gi ? '⬅️' : '➡️'} {g}</div>)}
      </div>
      <ul className="space-y-2">
        {items.map((x) => (
          <li key={x.text} className={`rounded-xl border-2 p-2 flex flex-wrap items-center gap-2 ${bad.includes(x.text) ? 'anim-shake' : ''}`} style={{ borderColor: bad.includes(x.text) ? 'var(--danger)' : done ? 'var(--success)' : 'var(--border)', background: 'var(--card-solid)' }}>
            <span className="flex-1 min-w-[45%] font-medium">{bidi(x.text)}</span>
            {task.groups.map((g, gi) => (
              <button key={g} className={`chip !px-3 !py-1.5 text-sm ${ans[x.text] === gi ? 'chip-on' : ''}`} onClick={() => set(x.text, gi)} aria-pressed={ans[x.text] === gi} aria-label={`${x.text} שייך ל${g}`}>
                {g}
              </button>
            ))}
            {bad.includes(x.text) && <X size={18} style={{ color: 'var(--danger)' }} />}
          </li>
        ))}
      </ul>
      <CheckButton disabled={Object.keys(ans).length !== items.length} onClick={onCheck} done={done} />
    </div>
  );
}

/* ───────── השלם את החסר: renders the sentence with a slot ───────── */
export function BlankSentence({ prompt, filled }) {
  const [a, b] = prompt.split('___');
  return (
    <span>
      {bidi(a)}
      <span className="inline-block min-w-[4.5rem] mx-1 px-2 rounded-lg border-b-4 text-center font-bold" style={{ borderColor: filled ? 'var(--success)' : 'var(--primary)', background: 'var(--track)' }}>{filled || ' ? '}</span>
      {b}
    </span>
  );
}

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// A calm 10-minute focus ring. No ticking, no red, no alarms – just a soft suggestion to take a break.
const TOTAL = 10 * 60;

export default function FocusTimer() {
  const [left, setLeft] = useState(TOTAL);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running || left <= 0) return;
    const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [running, left]);

  const r = 16, c = 2 * Math.PI * r, frac = left / TOTAL;
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0');

  if (left === 0)
    return (
      <button className="chip text-xs" onClick={() => { setLeft(TOTAL); setRunning(true); }} title="התחלת סבב ריכוז חדש">
        🧘 זמן להפסקה קצרה. עוד סבב?
      </button>
    );

  return (
    <button className="flex items-center gap-1.5 text-xs muted" onClick={() => setRunning(!running)} aria-label={`טיימר ריכוז: ${mm}:${ss}. ${running ? 'השהה' : 'המשך'}`}>
      <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden>
        <circle cx="19" cy="19" r={r} fill="none" stroke="var(--track)" strokeWidth="3" />
        <circle cx="19" cy="19" r={r} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform="rotate(-90 19 19)" opacity="0.7" />
      </svg>
      <span className="tabular-nums">{mm}:{ss}</span>
      {running ? <Pause size={14} /> : <Play size={14} />}
    </button>
  );
}

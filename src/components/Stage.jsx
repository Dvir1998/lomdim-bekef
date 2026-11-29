import { useMemo, useRef } from 'react';
import { Home, Maximize, Minimize, Volume2, VolumeX } from 'lucide-react';
import { GUIDES } from '../data/characters.js';
import { useStore } from '../lib/store.jsx';
import { play } from '../lib/sound.js';

export function Fireflies({ count = 16 }) {
  const dots = useMemo(() => Array.from({ length: count }, () => ({ l: Math.random() * 100, t: 10 + Math.random() * 80, d: 7 + Math.random() * 7, b: 1.8 + Math.random() * 2.5, s: 3 + Math.random() * 4 })), [count]);
  return <div className="decor absolute inset-0 pointer-events-none" aria-hidden>{dots.map((x, i) => <span key={i} className="firefly" style={{ left: `${x.l}%`, top: `${x.t}%`, width: x.s, height: x.s, '--d': `${x.d}s`, '--b': `${x.b}s`, animationDelay: `${-i * 0.7}s` }} />)}</div>;
}

export function Title3D({ text, className = '' }) {
  return <span className={`t3d ${className}`} data-text={text}><span>{text}</span></span>;
}

export function ColorBars() {
  return <div className="color-bars" aria-hidden>{['#2563eb', '#7c3aed', '#16a34a', '#dc2626'].map((c) => <span key={c} style={{ background: c }} />)}</div>;
}

// Sound / home / fullscreen buttons, like a game console overlay.
export function StageControls({ onHome }) {
  const { state, dispatch } = useStore();
  const sound = state.settings?.sound !== false;
  const full = typeof document !== 'undefined' && !!document.fullscreenElement;
  const toggleFull = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* not allowed in this frame */ }
  };
  return (
    <div className="flex gap-2" dir="ltr">
      <button className="round-ctrl" onClick={() => { dispatch({ type: 'SETTINGS', patch: { sound: !sound } }); if (!sound) play('click'); }} aria-label={sound ? 'השתק צלילים' : 'הפעל צלילים'}>{sound ? <Volume2 size={20} /> : <VolumeX size={20} />}</button>
      {onHome && <button className="round-ctrl" onClick={onHome} aria-label="מסך הבית"><Home size={20} /></button>}
      {document.fullscreenEnabled && <button className="round-ctrl" onClick={toggleFull} aria-label="מסך מלא">{full ? <Minimize size={20} /> : <Maximize size={20} />}</button>}
    </div>
  );
}

// Cinematic stage with parallax background and 3D tilt that follows the pointer.
export default function Stage({ children, className = '', onHome }) {
  const ref = useRef();
  const move = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    ref.current.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    ref.current.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const reset = () => { ref.current?.style.setProperty('--px', 0); ref.current?.style.setProperty('--py', 0); };
  return (
    <div ref={ref} className={`stage ${className}`} onPointerMove={move} onPointerLeave={reset}>
      <div className="stage-bg" aria-hidden />
      <Fireflies />
      <div className="absolute top-4 left-4 z-10"><StageControls onHome={onHome} /></div>
      {children}
    </div>
  );
}

export function Lineup({ selected, onPick, height = 'clamp(150px, 30vh, 330px)', showNames = true }) {
  return (
    <div className="stage-3d flex items-end justify-center gap-1 sm:gap-6" style={{ '--ch': height }}>
      {GUIDES.map((g, i) => {
        const cls = selected ? (selected === g.id ? 'char-on' : 'char-dim') : '';
        return (
          <button key={g.id} type="button" className={`char ${cls}`} style={{ '--delay': `${i * -0.6}s`, '--c': g.color }} onClick={() => onPick?.(g.id)} aria-pressed={selected === g.id} aria-label={`${g.name}: ${g.power}`} tabIndex={onPick ? 0 : -1}>
            <img src={g.img} alt="" draggable={false} />
            {showNames && <span className="name-pill">{g.name}</span>}
          </button>
        );
      })}
    </div>
  );
}

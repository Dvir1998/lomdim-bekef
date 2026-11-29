import { useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { AVATARS } from '../data/constants.js';

export const avatarEmoji = (id) => AVATARS.find((a) => a.id === id)?.e || '🦊';
export const displayName = (p) => (p?.nickname || '').trim() || p?.name || '';

export function Avatar({ profile, size = 40, className = '' }) {
  if (profile?.avatar === 'photo' && profile.photo)
    return <img src={profile.photo} alt="" width={size} height={size} className={`rounded-full object-cover shrink-0 ${className}`} style={{ width: size, height: size, boxShadow: '0 0 0 2px var(--primary)' }} />;
  return <span className={`leading-none shrink-0 ${className}`} style={{ fontSize: size * 0.8 }} aria-hidden>{avatarEmoji(profile?.avatar)}</span>;
}

// Math inside Hebrew text: isolate formulas as left-to-right so "1/4 + 2/4 = 3/4" and "1/3 > 1/5" read correctly.
const MATH_RUN = /([0-9A-Za-zΔ√(][0-9A-Za-zΔ²³√·÷×+\-=<>()/., ]*[0-9A-Za-z²³)])/g;
const HAS_OP = /[=<>+÷×·√²]/;
export function bidi(text, keyBase = 'b') {
  const parts = String(text ?? '').split(MATH_RUN);
  return parts.map((p, i) => (i % 2 === 1 && HAS_OP.test(p) && /[0-9]/.test(p) ? <bdi key={`${keyBase}${i}`} dir="ltr">{p}</bdi> : p));
}

// Renders **bold** segments safely (no HTML injection), with math isolated LTR.
export function RichText({ text, className = '' }) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return (
    <span className={className}>
      {parts.map((p, i) => (p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{bidi(p.slice(2, -2), `s${i}`)}</strong> : <span key={i}>{bidi(p, `t${i}`)}</span>))}
    </span>
  );
}

export function Bar({ value, max = 1, label }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return (
    <div className="bar" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Confetti({ count = 36 }) {
  const pieces = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.6,
      color: ['var(--primary)', 'var(--accent)', 'var(--success)', 'var(--warn)'][i % 4],
      rot: Math.random() * 360,
    })),
    [count]
  );
  return (
    <div className="decor" aria-hidden>
      {pieces.map((p, i) => (
        <span key={i} className="confetti-piece" style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, transform: `rotate(${p.rot}deg)` }} />
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={`card anim-fade w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-b-none sm:rounded-b-[var(--radius)]`} style={{ background: 'var(--card-solid)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-xl font-bold">{title}</h2>
          <button className="btn btn-ghost !p-2 !min-h-0" onClick={onClose} aria-label="סגירה"><X size={20} /></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <div className="mb-5">
      <h3 className="font-bold mb-2">{title}</h3>
      {children}
    </div>
  );
}

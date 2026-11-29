import { guideForTone } from '../data/characters.js';

// The student's guide speaking in a bubble. mood: 'idle' | 'happy' | 'sad' (re-keyed to replay the animation).
export function GuideSay({ tone, children, mood = 'idle', moodKey = 0, size = 56, className = '' }) {
  const g = guideForTone(tone);
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <img key={`${mood}-${moodKey}`} src={g.img} alt={g.name} width={size} height={size} className={`guide-face shrink-0 ${mood === 'happy' ? 'guide-happy' : mood === 'sad' ? 'guide-sad' : ''}`} style={{ width: size, height: size, '--c': g.color }} />
      <div className="bubble flex-1" style={{ background: `color-mix(in srgb, ${g.color} 16%, var(--card-solid))`, border: `2px solid color-mix(in srgb, ${g.color} 55%, transparent)` }}>
        <div className="text-xs font-black mb-0.5" style={{ color: g.color }}>{g.name}</div>
        {children}
      </div>
    </div>
  );
}

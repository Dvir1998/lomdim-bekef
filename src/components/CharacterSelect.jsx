import { ArrowLeft, ArrowRight } from 'lucide-react';
import { guideById } from '../data/characters.js';
import { play } from '../lib/sound.js';
import Stage, { Lineup, Title3D } from './Stage.jsx';

// "עם מי יוצאים לדרך?" – the chosen guide steps forward, the others fade, an info card slides in.
export default function CharacterSelect({ value, onChange, onConfirm, onBack }) {
  const g = guideById(value);
  return (
    <div className="min-h-full p-2 sm:p-5 flex items-center justify-center">
      <Stage className="w-full max-w-6xl min-h-[92vh] sm:min-h-[86vh] flex flex-col pt-20 pb-4 px-2 sm:px-6">
        <h1 className="text-center text-[2.1rem] sm:text-6xl anim-fade"><Title3D text="עם מי יוצאים לדרך?" /></h1>
        <p className="text-center text-white/80 font-semibold mt-1">כל מדריך מלמד בסגנון אחר. בחרו את מי שמתאים לכם (אפשר להחליף תמיד)</p>

        <div className="flex-1 relative flex flex-col lg:flex-row items-center lg:items-end justify-center gap-4 mt-4">
          <div className={`flex-1 flex justify-center items-end transition-all duration-500 ${g ? 'lg:translate-x-[15%]' : ''}`}>
            <Lineup selected={value} onPick={(id) => { play('click'); onChange(id); }} height="clamp(150px, 34vh, 360px)" />
          </div>

          {g && (
            <aside key={g.id} className="info-card anim-pop w-full max-w-sm p-5 pt-0 text-center lg:absolute lg:left-2 lg:top-1/2 lg:-translate-y-1/2 z-10" style={{ '--c': g.color }} aria-live="polite">
              <span className="inline-block -translate-y-1/2 px-6 py-1.5 rounded-full text-white text-2xl font-black" style={{ background: g.color }}>{g.name}</span>
              <p className="text-xl sm:text-2xl font-black leading-snug -mt-1">"{g.quote}"</p>
              <p className="mt-3 font-extrabold" style={{ color: g.color }}>{g.power}</p>
              <p className="text-sm text-slate-600">{g.powerDesc}</p>
              <button className="btn mt-4 text-xl px-8 font-black text-[#2a1500]" style={{ background: 'linear-gradient(180deg,#ffd25a,#ff9a0a)', boxShadow: '0 5px 0 #b86400, 0 10px 18px rgba(0,0,0,.25)', borderRadius: 999 }} onClick={() => { play('win'); onConfirm(); }}>
                יוצאים לדרך! <ArrowLeft size={20} />
              </button>
            </aside>
          )}
        </div>
        {onBack && <button className="btn btn-ghost text-white self-start mt-3 relative z-10" onClick={onBack}><ArrowRight size={18} /> חזרה</button>}
      </Stage>
    </div>
  );
}

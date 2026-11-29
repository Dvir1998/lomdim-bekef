import { useState } from 'react';
import { PACKS } from '../content/index.js';
import { SUBJECTS } from '../data/constants.js';
import { play } from '../lib/sound.js';
import Stage, { ColorBars, Lineup, Title3D } from './Stage.jsx';
import { Modal } from './ui.jsx';

const HOW = [
  ['🧒', 'בוחרים מי אתם', 'שם, שכבה ודמות, או תמונה שלכם.'],
  ['🧭', 'בוחרים מדריך', 'כל מדריך מלמד בסגנון אחר: ציני, מצחיק, מקצועי, סיפורי או קצר.'],
  ['🗺️', 'בוחרים נושא ומשחקים', 'שיעור קצר ואחריו משחקים: התאמה, סדר נכון, מיון, השלמה ושאלות.'],
  ['🏆', 'אוספים פרסים', 'XP, מטבעות, תגים, רצף יומי, ובסוף כל נושא קרב בוס.'],
];

export default function TitleScreen({ onStart }) {
  const [how, setHow] = useState(false);
  return (
    <div className="min-h-full p-2 sm:p-5 flex items-center justify-center">
      <Stage className="w-full max-w-6xl min-h-[92vh] sm:min-h-[86vh] flex flex-col items-center pt-20 pb-6 px-3 text-center">
        <div className="banner-box px-5 py-3 anim-fade">
          <p className="font-extrabold text-lg sm:text-2xl" style={{ color: '#ffc44d' }}>עולם משחק חדש: לומדים כל מקצוע בכיף!</p>
          <p className="font-bold text-sm sm:text-base text-white">{SUBJECTS.length} מקצועות, {PACKS.length} נושאים ו-5 מדריכים שמחכים לך</p>
        </div>
        <div className="mt-5 mb-2"><ColorBars /></div>
        <h1 className="text-[3.2rem] sm:text-[6rem] my-2 anim-pop"><Title3D text="לומדים בכיף" /></h1>
        <div className="flex-1 flex items-end w-full justify-center mt-2">
          <Lineup height="clamp(140px, 30vh, 320px)" showNames={false} />
        </div>
        <div className="flex flex-col items-center gap-3 mt-4 relative z-10">
          <button className="btn btn-primary text-2xl sm:text-3xl px-12 py-4" onClick={() => { play('win'); onStart(); }}>מתחילים!</button>
          <button className="btn btn-ghost text-white text-lg px-8" onClick={() => setHow(true)}>איך משחקים?</button>
        </div>
      </Stage>
      {how && (
        <Modal title="איך משחקים?" onClose={() => setHow(false)}>
          <ol className="space-y-3">
            {HOW.map(([e, t, d], i) => (
              <li key={t} className="flex gap-3 items-start">
                <span className="text-3xl">{e}</span>
                <span><b>{i + 1}. {t}</b><br /><span className="muted text-sm">{d}</span></span>
              </li>
            ))}
          </ol>
          <button className="btn btn-primary w-full mt-5" onClick={() => { setHow(false); onStart(); }}>הבנתי, מתחילים!</button>
        </Modal>
      )}
    </div>
  );
}

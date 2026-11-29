import { useCallback, useEffect, useRef, useState } from 'react';
import HUD from './components/HUD.jsx';
import Home from './components/Home.jsx';
import LevelMap from './components/LevelMap.jsx';
import Onboarding from './components/Onboarding.jsx';
import Quest from './components/Quest.jsx';
import QuestComplete from './components/QuestComplete.jsx';
import Settings from './components/Settings.jsx';
import Trophies from './components/Trophies.jsx';
import { useStore } from './lib/store.jsx';
import { packById } from './content/index.js';
import TitleScreen from './components/TitleScreen.jsx';
import sceneUrl from './assets/bg.webp';
import { play as sfx, setSoundEnabled } from './lib/sound.js';
import { LevelUpOverlay } from './components/Effects.jsx';
import { playerLevel } from './data/constants.js';

export default function App() {
  const { state, dispatch } = useStore();
  const { profile } = state;
  const [preview, setPreview] = useState({ theme: 'cinema', focus: false });
  const [started, setStarted] = useState(false); // live preview during onboarding
  const [view, setView] = useState({ screen: 'home' });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [xpPop, setXpPop] = useState(0);
  const popTimer = useRef();
  const [levelUp, setLevelUp] = useState(null);
  const prevLevel = useRef(playerLevel(state.xp).level);
  useEffect(() => {
    const lv = playerLevel(state.xp).level;
    if (lv > prevLevel.current && state.profile) { setLevelUp(lv); sfx('levelup'); }
    prevLevel.current = lv;
  }, [state.xp, state.profile]);

  const theme = profile?.theme || preview.theme;
  const focus = profile ? profile.focus : preview.focus;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.focus = String(!!focus);
    root.style.setProperty('--scene', `url(${sceneUrl})`);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = { cinema: '#0a1230', cyber: '#070b18', zen: '#f6f5ef', pop: '#fff1b8' }[theme];
  }, [theme, focus]);

  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  useEffect(() => { setSoundEnabled(state.settings?.sound !== false && !focus); }, [state.settings?.sound, focus]);

  const gainXp = useCallback((n) => {
    dispatch({ type: 'ADD_XP', amount: n });
    setXpPop(n);
    clearTimeout(popTimer.current);
    popTimer.current = setTimeout(() => setXpPop(0), 1100);
  }, [dispatch]);

  if (!profile) return <div className="app-bg" dir="rtl">{started ? <Onboarding preview={preview} setPreview={setPreview} onExit={() => setStarted(false)} /> : <TitleScreen onStart={() => setStarted(true)} />}</div>;

  const openPack = (packId) => {
    const p = packById(packId);
    dispatch({ type: 'OPEN_TRACK', packId, subjectId: p.subject, topic: p.title });
    setView({ screen: 'map', packId });
  };
  const play = (level) => setView((v) => ({ ...v, screen: 'quest', level, run: Date.now() }));

  return (
    <div className="app-bg pb-10" dir="rtl">
      <HUD go={(screen) => setView({ screen })} openSettings={() => setSettingsOpen(true)} xpPop={xpPop} />
      {view.screen === 'home' && <Home openPack={openPack} />}
      {view.screen === 'map' && <LevelMap packId={view.packId} play={play} back={() => setView({ screen: 'home' })} />}
      {view.screen === 'quest' && (
        <Quest
          key={view.run}
          packId={view.packId}
          level={view.level}
          gainXp={gainXp}
          onDone={() => setView((v) => ({ ...v, screen: 'done' }))}
          exit={() => setView((v) => ({ ...v, screen: 'map' }))}
        />
      )}
      {view.screen === 'done' && (
        <QuestComplete
          level={view.level}
          nextLevel={() => play(view.level + 1)}
          replay={() => play(view.level)}
          toMap={() => setView((v) => ({ ...v, screen: 'map' }))}
          toHome={() => setView({ screen: 'home' })}
        />
      )}
      {view.screen === 'trophies' && <Trophies back={() => setView({ screen: 'home' })} />}
      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
      {levelUp && <LevelUpOverlay level={levelUp} profile={profile} focus={profile.focus} onClose={() => setLevelUp(null)} />}
    </div>
  );
}

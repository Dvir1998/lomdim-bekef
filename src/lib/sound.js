// Tiny synthesized sound effects (Web Audio) – no audio files, works offline.
let ctx = null;
let enabled = true;
export const setSoundEnabled = (on) => { enabled = on; };

function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  const c = ctx;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

const SOUNDS = {
  click: () => tone(660, 0, 0.08, 'triangle', 0.06),
  right: () => { tone(784, 0, 0.14); tone(1047, 0.1, 0.22); },
  wrong: () => { tone(330, 0, 0.16, 'triangle', 0.08); tone(262, 0.12, 0.22, 'triangle', 0.07); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.1)),
  levelup: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.35, 'square', 0.05)),
  boss: () => { tone(110, 0, 0.4, 'sawtooth', 0.05); tone(98, 0.25, 0.5, 'sawtooth', 0.05); },
};

export function play(name) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    SOUNDS[name]?.();
  } catch { /* audio unavailable – silently ignore */ }
}

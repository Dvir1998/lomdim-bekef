// Hebrew text-to-speech via the browser Web Speech API.
// Hebrew voices exist on Chrome/Android/iOS; many Windows/Mac desktops have none installed.
const hasApi = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function hebrewVoice() {
  if (!hasApi()) return null;
  return window.speechSynthesis.getVoices().find((v) => /^(he|iw)(-|_|$)/i.test(v.lang)) || null;
}

export function ttsStatus() {
  if (!hasApi()) return 'none';
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return 'loading';
  return hebrewVoice() ? 'ok' : 'no-hebrew';
}

export function onVoicesReady(cb) {
  if (!hasApi()) return () => {};
  const h = () => cb(ttsStatus());
  window.speechSynthesis.addEventListener?.('voiceschanged', h);
  const t = setTimeout(h, 1200);
  return () => { window.speechSynthesis.removeEventListener?.('voiceschanged', h); clearTimeout(t); };
}

export function speak(text, { onEnd } = {}) {
  if (!hasApi()) return false;
  stopSpeaking();
  const u = new SpeechSynthesisUtterance(String(text).replace(/\*\*/g, ''));
  u.lang = 'he-IL';
  const v = hebrewVoice();
  if (v) u.voice = v;
  u.rate = 0.95;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
  return true;
}

export function stopSpeaking() {
  if (hasApi()) window.speechSynthesis.cancel();
}

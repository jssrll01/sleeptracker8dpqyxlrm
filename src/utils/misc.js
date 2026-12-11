export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export const hap = { on: true };
export const snd = { on: false };
let ac = null;
export function audioCtx() {
  try {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ac = new A();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) { return null; }
}
export function tone(freq = 660, ms = 40, vol = 0.04) {
  const c = audioCtx();
  if (!c) return;
  try {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + ms / 1000 + 0.02);
  } catch (e) { /* ignore */ }
}
export const haptic = (ms = 10) => {
  if (hap.on && typeof navigator !== 'undefined' && navigator.vibrate) {
    try { navigator.vibrate(ms); } catch (e) { /* ignore */ }
  }
  if (snd.on) tone(ms > 10 ? 520 : 720, 35, 0.03);
};

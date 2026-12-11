import { audioCtx } from './misc';

export const SOUNDS = [
  { k: 'rain', l: 'Soft rain', noise: 'pink', cut: 2400, lfo: 0 },
  { k: 'ocean', l: 'Ocean waves', noise: 'brown', cut: 1000, lfo: 0.09 },
  { k: 'fan', l: 'Fan hum', noise: 'brown', cut: 380, lfo: 0 },
  { k: 'white', l: 'White noise', noise: 'white', cut: 9000, lfo: 0 }
];
const st = { key: null, nodes: null, timer: null, until: 0, vol: 0.5 };
let snap = { key: null, until: 0, vol: 0.5 };
const subs = new Set();
const emit = () => { snap = { key: st.key, until: st.until, vol: st.vol }; subs.forEach((f) => f()); };
export const subscribe = (f) => { subs.add(f); return () => { subs.delete(f); }; };
export const ambientState = () => snap;

function buffer(c, kind) {
  const len = c.sampleRate * 3, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
    else d[i] = w * 0.3;
  }
  return b;
}
export function stopAmbient() {
  if (st.timer) { clearTimeout(st.timer); st.timer = null; }
  st.until = 0;
  const n = st.nodes;
  st.nodes = null; st.key = null;
  if (n) {
    try {
      const t = n.c.currentTime;
      n.g.gain.cancelScheduledValues(t);
      n.g.gain.setValueAtTime(n.g.gain.value, t);
      n.g.gain.linearRampToValueAtTime(0, t + 0.6);
      setTimeout(() => { try { n.src.stop(); if (n.lfo) n.lfo.stop(); } catch (e) { /* ignore */ } }, 700);
    } catch (e) { /* ignore */ }
  }
  emit();
}
export function playAmbient(key) {
  stopAmbient();
  const c = audioCtx();
  const s = SOUNDS.find((x) => x.k === key);
  if (!c || !s) return false;
  try {
    const src = c.createBufferSource();
    src.buffer = buffer(c, s.noise); src.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = s.cut;
    const g = c.createGain(), t = c.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(st.vol, t + 1.5);
    src.connect(f); f.connect(g); g.connect(c.destination);
    let lfo = null;
    if (s.lfo) {
      lfo = c.createOscillator(); const lg = c.createGain();
      lfo.frequency.value = s.lfo; lg.gain.value = 600;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    }
    src.start();
    st.nodes = { c, src, g, lfo }; st.key = key;
    emit();
    return true;
  } catch (e) { return false; }
}
export function setVolume(v) {
  st.vol = v;
  if (st.nodes) { try { st.nodes.g.gain.setTargetAtTime(v, st.nodes.c.currentTime, 0.15); } catch (e) { /* ignore */ } }
  emit();
}
export function setStopTimer(min) {
  if (st.timer) { clearTimeout(st.timer); st.timer = null; }
  st.until = 0;
  if (min > 0 && st.key) { st.until = Date.now() + min * 60000; st.timer = setTimeout(stopAmbient, min * 60000); }
  emit();
}

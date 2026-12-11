import { dkey } from './time';
import { uid } from './misc';

export function download(name, text, type) {
  try {
    const b = new Blob([text], { type });
    const u = URL.createObjectURL(b);
    const a = document.createElement('a');
    a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
    return true;
  } catch (e) { return false; }
}
export const toJSON = (sessions, settings, extras) =>
  JSON.stringify({ app: 'sleeptracker', version: 1, exportedAt: new Date().toISOString(), sessions, settings, extras }, null, 2);

export function toCSV(sessions) {
  const cols = ['date', 'type', 'bedtime', 'waketime', 'minutes', 'quality', 'mood', 'energy', 'latency', 'interruptions', 'factors', 'tags', 'dream', 'notes'];
  const esc = (v) => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = sessions.slice().sort((a, b) => a.wake - b.wake).map((s) => [
    dkey(s.wake), s.type, new Date(s.bed).toISOString(), new Date(s.wake).toISOString(), s.dur, s.quality, s.mood, s.energy,
    s.latency == null ? '' : s.latency, s.interruptions, Object.keys(s.factors || {}).filter((k) => s.factors[k]).join('|'),
    (s.tags || []).join('|'), s.dream || '', s.notes || ''
  ].map(esc).join(','));
  return [cols.join(','), ...rows].join('\n');
}

export function parseBackup(text) {
  let d;
  try { d = JSON.parse(text); } catch (e) { return { error: 'This file is not valid JSON.' }; }
  const list = Array.isArray(d) ? d : d && Array.isArray(d.sessions) ? d.sessions : null;
  if (!list) return { error: 'No sleep records were found in this file.' };
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
  return { sessions: list, settings: obj(d.settings), extras: obj(d.extras) };
}

export async function shareText(title, text) {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return 'shared'; }
  } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch (e) { return 'failed'; }
}

export function sampleData() {
  const out = [], t = new Date();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const r5 = (v) => Math.max(1, Math.min(5, Math.round(v)));
  for (let i = 28; i >= 1; i--) {
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i);
    const wk = d.getDay() === 5 || d.getDay() === 6;
    const bedMin = 1350 + Math.round(rnd(-40, wk ? 100 : 50));
    const bed = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, bedMin).getTime();
    const dur = Math.round(rnd(330, 530));
    const f = { caffeine: Math.random() < 0.3, alcohol: Math.random() < 0.15, screen: Math.random() < 0.4, exercise: Math.random() < 0.4, stress: Math.random() < 0.3 };
    const q = r5(3 + (dur - 420) / 90 - (f.alcohol ? 1 : 0) - (f.stress ? 0.6 : 0) + rnd(-0.6, 0.6));
    out.push({
      id: uid(), type: 'night', bed, wake: bed + dur * 60000, dur, quality: q, mood: r5(q + rnd(-1, 1)), energy: r5(q + rnd(-1, 1)),
      latency: Math.round(rnd(5, 40) / 5) * 5, interruptions: Math.floor(rnd(0, 3.5)), factors: f, tags: ['Sample'],
      notes: '', dream: '', env: { noise: 'quiet', light: 'dark', temp: 20 }, createdAt: Date.now()
    });
    if (i % 6 === 0) {
      const nb = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 14, 0).getTime();
      out.push({ id: uid(), type: 'nap', bed: nb, wake: nb + 1500000, dur: 25, quality: 4, mood: 4, energy: 4, latency: null, interruptions: 0, factors: {}, tags: ['Sample'], notes: '', createdAt: Date.now() });
    }
  }
  return out;
}

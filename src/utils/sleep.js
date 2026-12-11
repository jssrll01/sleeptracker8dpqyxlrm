import { dkey, minsOf, parseKey, fmtDur } from './time';

export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const circDiff = (a, b) => { const d = Math.abs(a - b) % 1440; return Math.min(d, 1440 - d); };
export function circMean(list) {
  if (!list.length) return null;
  let x = 0, y = 0;
  list.forEach((m) => { const a = (m / 1440) * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); });
  let a = Math.atan2(y, x);
  if (a < 0) a += 2 * Math.PI;
  return Math.round((a / (2 * Math.PI)) * 1440) % 1440;
}
export function circSd(list) {
  const m = circMean(list);
  if (m == null || list.length < 2) return 0;
  const ds = list.map((v) => circDiff(v, m));
  return Math.sqrt(ds.reduce((a, d) => a + d * d, 0) / ds.length);
}

export const FORMULA = [
  'Duration, up to 45 points: full marks at your goal, up to 25 percent over it. Less sleep earns proportionally fewer points.',
  'Quality, up to 25 points: your 1 to 5 rating.',
  'Time to fall asleep, up to 10 points: full marks at 15 minutes or less, zero at 60 minutes.',
  'Interruptions, up to 10 points: minus 2 points per time you woke.',
  'Bedtime match, up to 10 points: full marks within 30 minutes of your bedtime goal, zero at 150 minutes away.'
];

export function score(s, goal) {
  if (!s || s.type === 'nap') return null;
  const gm = goal.hours * 60, r = s.dur / gm;
  const dur = r <= 1 ? 45 * r : r <= 1.25 ? 45 : Math.max(25, 45 - (r - 1.25) * 60);
  const qual = ((s.quality || 3) / 5) * 25;
  const lat = s.latency == null ? 10 : clamp(10 - ((s.latency - 15) / 45) * 10, 0, 10);
  const intr = Math.max(0, 10 - 2 * (s.interruptions || 0));
  const dev = circDiff(minsOf(s.bed), goal.bedMin);
  const reg = clamp(10 - ((dev - 30) / 120) * 10, 0, 10);
  const parts = [
    { k: 'Duration', got: dur, max: 45 },
    { k: 'Quality', got: qual, max: 25 },
    { k: 'Time to fall asleep', got: lat, max: 10 },
    { k: 'Interruptions', got: intr, max: 10 },
    { k: 'Bedtime match', got: reg, max: 10 }
  ];
  return { total: Math.round(parts.reduce((a, p) => a + p.got, 0)), parts, dev };
}

export function status(total) {
  if (total == null) return null;
  if (total >= 85) return { key: 'healthy', label: 'Healthy', tone: 'good', text: 'Your sleep met your goal with good quality and timing.' };
  if (total >= 70) return { key: 'stable', label: 'Stable', tone: 'accent', text: 'Your sleep is steady. A small tweak could lift it further.' };
  if (total >= 50) return { key: 'needs', label: 'Needs Improvement', tone: 'warn', text: 'Some parts of this night fell short of your goals.' };
  return { key: 'poor', label: 'Poor', tone: 'bad', text: 'This night was well below your goals. Check the reasons below.' };
}

export function explain(s, goal) {
  const out = [];
  const gm = goal.hours * 60;
  if (s.type === 'nap') {
    out.push('Naps are tracked separately and do not get a score. Short naps protect your night sleep.');
    return out;
  }
  if (s.dur < gm * 0.85) out.push('You slept ' + fmtDur(s.dur) + ', which is ' + fmtDur(gm - s.dur) + ' under your ' + goal.hours + ' hour goal.');
  else if (s.dur > gm * 1.25) out.push('You slept ' + fmtDur(s.dur) + ', well over your goal. Very long sleep can leave you groggy.');
  if ((s.latency || 0) > 30) out.push('Falling asleep took ' + s.latency + ' minutes. A wind-down routine can help.');
  if ((s.interruptions || 0) >= 2) out.push('You woke ' + s.interruptions + ' times, which fragments sleep.');
  if ((s.quality || 3) <= 2) out.push('You rated this sleep low, so recovery is likely below what the hours suggest.');
  const f = s.factors || {};
  const hits = ['caffeine', 'alcohol', 'screen', 'stress'].filter((x) => f[x]);
  if (hits.length) out.push('Factors that can hurt sleep were present: ' + hits.join(', ') + '.');
  const dev = circDiff(minsOf(s.bed), goal.bedMin);
  if (dev > 60) out.push('Bedtime was ' + fmtDur(dev) + ' away from your bedtime goal.');
  if (!out.length) out.push('Duration, quality and timing all look healthy.');
  return out;
}

export function analyze(sessions, goal, now = Date.now()) {
  const nights = sessions.filter((s) => s.type === 'night').sort((a, b) => b.wake - a.wake);
  const t = new Date(now);
  const keys = Array.from({ length: 7 }, (_, i) => dkey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - (6 - i))));
  const byDay = {};
  sessions.forEach((s) => { const k = dkey(s.wake); byDay[k] = (byDay[k] || 0) + s.dur; });
  const week = keys.map((k) => ({ key: k, min: byDay[k] || 0, label: parseKey(k).toLocaleDateString(undefined, { weekday: 'short' }) }));
  const logged = week.filter((d) => d.min > 0);
  const avg7 = logged.length ? Math.round(logged.reduce((a, d) => a + d.min, 0) / logged.length) : 0;
  const debt7 = Math.round(logged.reduce((a, d) => a + Math.max(0, goal.hours * 60 - d.min), 0));
  const nk = new Set(nights.map((s) => dkey(s.wake)));
  let streak = 0;
  let c = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  if (!nk.has(dkey(c))) c = new Date(c.getFullYear(), c.getMonth(), c.getDate() - 1);
  while (nk.has(dkey(c))) { streak++; c = new Date(c.getFullYear(), c.getMonth(), c.getDate() - 1); }
  const recent = nights.slice(0, 14);
  const beds = recent.map((s) => minsOf(s.bed)), wakes = recent.map((s) => minsOf(s.wake));
  const sd = circSd(beds);
  const cons = recent.length >= 3 ? { score: Math.round(clamp(100 - (sd / 90) * 100, 0, 100)), sd: Math.round(sd), label: sd <= 30 ? 'Stable' : sd <= 60 ? 'Somewhat irregular' : 'Unstable' } : null;
  const scored = nights.map((s) => ({ s, total: score(s, goal).total }));
  const best = scored.length ? scored.reduce((a, b) => (b.total > a.total ? b : a)) : null;
  const worst = scored.length ? scored.reduce((a, b) => (b.total < a.total ? b : a)) : null;
  return { nights, last: nights[0] || null, count: nights.length, week, avg7, debt7, streak, cons, avgBed: circMean(beds), avgWake: circMean(wakes), best, worst };
}

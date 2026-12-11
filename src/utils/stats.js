import { score, circMean, circSd, circDiff, clamp } from './sleep';
import { dkey, parseKey, minsOf, fmtDur, fmtMin } from './time';
import { FACTORS } from '../data/constants';

export const dayStart = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
export const shift = (t, n) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes()).getTime(); };
export const nightsOf = (list) => list.filter((s) => s.type === 'night');
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const midOf = (s) => (minsOf(s.bed) + s.dur / 2) % 1440;
export const avgScore = (list, goal) => Math.round(mean(list.map((s) => score(s, goal).total)));

export function periodStats(sessions, goal, start, end) {
  const ns = nightsOf(sessions).filter((s) => s.wake >= start && s.wake < end).sort((a, b) => a.wake - b.wake);
  const naps = sessions.filter((s) => s.type === 'nap' && s.wake >= start && s.wake < end);
  const scores = ns.map((s) => score(s, goal).total);
  const durs = ns.map((s) => s.dur);
  const beds = ns.map((s) => minsOf(s.bed)), wakes = ns.map((s) => minsOf(s.wake));
  const gm = goal.hours * 60, n = ns.length;
  const byDay = {};
  ns.forEach((s) => { const k = dkey(s.wake); byDay[k] = (byDay[k] || 0) + s.dur; });
  const debt = Object.keys(byDay).reduce((a, k) => a + Math.max(0, gm - byDay[k]), 0);
  const bedSd = circSd(beds), wakeSd = circSd(wakes), md = mean(durs);
  const durSd = Math.sqrt(mean(durs.map((d) => (d - md) * (d - md))));
  let best = null, worst = null;
  ns.forEach((s, i) => {
    if (!best || scores[i] > best.total) best = { s, total: scores[i] };
    if (!worst || scores[i] < worst.total) worst = { s, total: scores[i] };
  });
  return {
    nights: ns, naps, n, scores, best, worst,
    avgDur: Math.round(md), avgScore: n ? Math.round(mean(scores)) : null, debt: Math.round(debt),
    avgBed: circMean(beds), avgWake: circMean(wakes), bedSd: Math.round(bedSd), wakeSd: Math.round(wakeSd),
    consistency: n >= 3 ? Math.round(clamp(100 - (bedSd / 90) * 100, 0, 100)) : null,
    stability: n >= 3 ? Math.round(clamp(100 - ((bedSd + wakeSd) / 2 / 90) * 60 - (durSd / 120) * 40, 0, 100)) : null,
    avgQuality: n ? mean(ns.map((s) => s.quality)) : 0,
    avgLatency: n ? Math.round(mean(ns.map((s) => (s.latency == null ? 15 : s.latency)))) : 15
  };
}

export function compare(sessions, goal, days, now = Date.now()) {
  const end = shift(dayStart(now), 1), s1 = shift(end, -days), s0 = shift(s1, -days);
  return { cur: periodStats(sessions, goal, s1, end), prev: periodStats(sessions, goal, s0, s1) };
}

export function dailySeries(sessions, goal, start, days) {
  const byDay = {}, sc = {};
  nightsOf(sessions).forEach((s) => {
    const k = dkey(s.wake);
    byDay[k] = (byDay[k] || 0) + s.dur;
    sc[k] = Math.max(sc[k] || 0, score(s, goal).total);
  });
  return Array.from({ length: days }, (_, i) => {
    const t = shift(start, i), k = dkey(t), d = new Date(t);
    return { key: k, min: byDay[k] || 0, score: sc[k] || 0, label: days <= 7 ? d.toLocaleDateString(undefined, { weekday: 'short' }) : String(d.getDate()) };
  });
}

export function weeklySeries(sessions, goal, weeks = 12, now = Date.now()) {
  const end = shift(dayStart(now), 1);
  return Array.from({ length: weeks }, (_, i) => {
    const s = shift(end, -(weeks - i) * 7), p = periodStats(sessions, goal, s, shift(s, 7));
    return { key: String(s), min: p.avgDur, score: p.avgScore || 0, label: new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) };
  });
}

export function slope(series) {
  const pts = series.map((d, i) => [i, d.min]).filter((p) => p[1] > 0);
  if (pts.length < 3) return null;
  const mx = mean(pts.map((p) => p[0])), my = mean(pts.map((p) => p[1]));
  let num = 0, den = 0;
  pts.forEach((p) => { num += (p[0] - mx) * (p[1] - my); den += (p[0] - mx) * (p[0] - mx); });
  return den ? { m: num / den, b: my - (num / den) * mx } : null;
}

export function streaks(sessions, freezes = [], now = Date.now()) {
  const set = new Set(nightsOf(sessions).map((s) => dkey(s.wake)));
  const fz = new Set(freezes);
  const has = (k) => set.has(k) || fz.has(k);
  let c = dayStart(now);
  if (!has(dkey(c))) c = shift(c, -1);
  let cur = 0;
  while (has(dkey(c))) { cur++; c = shift(c, -1); }
  let longest = 0, run = 0, prev = null;
  [...new Set([...set, ...fz])].sort().forEach((k) => {
    run = prev != null && dkey(shift(prev, 1)) === k ? run + 1 : 1;
    prev = parseKey(k).getTime();
    longest = Math.max(longest, run);
  });
  return { cur, longest: Math.max(longest, cur) };
}

export function freezeInfo(sessions, freezes, now = Date.now()) {
  const ns = nightsOf(sessions);
  const set = new Set(ns.map((s) => dkey(s.wake)));
  const avail = Math.max(0, Math.min(2, Math.floor(ns.length / 7) - freezes.length));
  const y = dkey(shift(dayStart(now), -1)), y2 = dkey(shift(dayStart(now), -2));
  const can = avail > 0 && !set.has(y) && !freezes.includes(y) && (set.has(y2) || freezes.includes(y2));
  return { avail, can, day: y };
}

export function chronotype(nights) {
  if (nights.length < 5) return null;
  const mid = circMean(nights.slice(0, 30).map(midOf));
  const m = mid < 720 ? mid : mid - 1440;
  if (m < 180) return { label: 'Morning type', mid, text: 'Your sleep midpoint is early. You likely feel sharpest in the morning.' };
  if (m <= 270) return { label: 'Intermediate', mid, text: 'Your timing sits in the middle, so most schedules suit you.' };
  return { label: 'Evening type', mid, text: 'Your sleep midpoint is late. You may focus best later in the day.' };
}

export function socialJetLag(nights) {
  const isWe = (s) => { const d = new Date(s.wake).getDay(); return d === 0 || d === 6; };
  const we = nights.filter(isWe), wd = nights.filter((s) => !isWe(s));
  if (we.length < 2 || wd.length < 2) return null;
  return circDiff(circMean(we.map(midOf)), circMean(wd.map(midOf)));
}

export function correlations(nights, goal) {
  const out = [];
  FACTORS.forEach((f) => {
    const w = nights.filter((s) => s.factors && s.factors[f.k]);
    const wo = nights.filter((s) => !(s.factors && s.factors[f.k]));
    if (w.length >= 2 && wo.length >= 2) {
      const a = avgScore(w, goal), b = avgScore(wo, goal);
      out.push({ k: f.k, l: f.l, i: f.i, with: a, without: b, diff: a - b, n: w.length });
    }
  });
  return out.sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff));
}

export function heatmap(sessions, goal, weeks, weekStart = 0, now = Date.now()) {
  const sc = {};
  nightsOf(sessions).forEach((s) => { const k = dkey(s.wake); sc[k] = Math.max(sc[k] || 0, score(s, goal).total); });
  const today = dayStart(now);
  const dow = (new Date(today).getDay() - weekStart + 7) % 7;
  const start = shift(today, -(weeks - 1) * 7 - dow);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const t = shift(start, i), k = dkey(t);
    return { key: k, v: t > today ? -1 : sc[k] == null ? null : sc[k] };
  });
}

export function tips(p, goal, h24) {
  const t = [];
  const gm = goal.hours * 60;
  if (!p.n) return t;
  if (p.avgDur < gm - 30) t.push({ k: 'dur', title: 'Protect more time in bed', text: 'You average ' + fmtDur(p.avgDur) + ', about ' + fmtDur(gm - p.avgDur) + ' short of your goal. Move bedtime 15 minutes earlier each week.' });
  if (p.n >= 3 && p.bedSd > 45) t.push({ k: 'reg', title: 'Steady your bedtime', text: 'Your bedtime varies by about ' + p.bedSd + ' minutes. A fixed bedtime, weekends included, makes falling asleep easier.' });
  if (p.avgLatency > 25) t.push({ k: 'lat', title: 'Start winding down earlier', text: 'It takes you around ' + p.avgLatency + ' minutes to fall asleep. Begin the wind-down checklist 30 minutes before bed.' });
  if (p.avgQuality && p.avgQuality < 3) t.push({ k: 'q', title: 'Check your sleep environment', text: 'Quality ratings are low. A cool, dark and quiet room often helps more than extra hours.' });
  if (p.avgBed != null && circDiff(p.avgBed, goal.bedMin) > 45) t.push({ k: 'goal', title: 'Close the gap to your bedtime goal', text: 'You usually go to bed around ' + fmtMin(p.avgBed, h24) + ', which is ' + fmtDur(circDiff(p.avgBed, goal.bedMin)) + ' from your goal.' });
  if (!t.length) t.push({ k: 'ok', title: 'Keep doing what works', text: 'Duration, timing and quality are on track. Consistency is your best tool now.' });
  return t;
}

export function suggestBed(s, p) {
  const lat = p && p.n ? p.avgLatency : 15;
  const extra = p && p.debt > 120 ? 30 : p && p.debt > 45 ? 15 : 0;
  const m = (((s.wakeMin - s.goalHours * 60 - lat - extra) % 1440) + 1440) % 1440;
  return { min: (Math.round(m / 5) * 5) % 1440, lat, extra };
}

export function nextAt(min, now = Date.now()) {
  const d = new Date(now);
  let t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, min).getTime();
  if (t - now < -3 * 3600000) t = shift(t, 1);
  else if (t - now > 21 * 3600000) t = shift(t, -1);
  return t;
}

export function summaryText(p, h24, label = 'this week') {
  if (!p.n) return 'No nights logged ' + label + '.';
  return [
    'My sleep ' + label + ' (Sleep Tracker):',
    'Average sleep ' + fmtDur(p.avgDur) + ' across ' + p.n + ' nights',
    'Average score ' + p.avgScore + ' of 100',
    'Average bedtime ' + fmtMin(p.avgBed, h24) + ', wake ' + fmtMin(p.avgWake, h24),
    'Sleep debt ' + fmtDur(p.debt)
  ].join('\n');
}

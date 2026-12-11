export const DAY = 86400000;
export const pad = (n) => String(n).padStart(2, '0');
export const dkey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
export const parseKey = (k) => { const p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
export const minsOf = (ts) => { const d = new Date(ts); return d.getHours() * 60 + d.getMinutes(); };
export const at = (key, min, addDays = 0) => {
  const b = parseKey(key);
  return new Date(b.getFullYear(), b.getMonth(), b.getDate() + addDays, 0, min).getTime();
};
export const fmtMin = (m, h24) => {
  m = ((Math.round(m) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  if (h24) return pad(h) + ':' + pad(mm);
  return ((h + 11) % 12 + 1) + ':' + pad(mm) + ' ' + (h >= 12 ? 'PM' : 'AM');
};
export const fmtTs = (ts, h24) => fmtMin(minsOf(ts), h24);
export const fmtDur = (m) => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + 'h ' + pad(m % 60) + 'm' : m + 'm'; };
export const fmtDate = (ts, fmt = 'short') => {
  const d = new Date(ts);
  if (fmt === 'iso') return dkey(d);
  if (fmt === 'numeric') return d.toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' });
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};
export const buildTimes = (key, bedMin, wakeMin) => {
  const bed = at(key, bedMin);
  let wake = at(key, wakeMin);
  if (wake <= bed) wake = at(key, wakeMin, 1);
  return { bed, wake, dur: Math.round((wake - bed) / 60000) };
};

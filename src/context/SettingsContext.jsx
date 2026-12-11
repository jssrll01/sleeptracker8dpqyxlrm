import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../utils/storage';
import { hap, snd } from '../utils/misc';
import { TAGS } from '../data/constants';
import { WIDGETS } from '../data/content';

export const DEFAULTS = {
  name: '', avatar: 'moon', greet: 'time', theme: 'system', accent: 'teal', fontSize: 'm', density: 'comfortable', radius: 'soft', chartStyle: 'bars',
  h24: false, dateFmt: 'short', weekStart: 0, tempUnit: 'c', goalHours: 8, bedMin: 1380, wakeMin: 420,
  reduceMotion: false, haptics: true, sound: false, toastPos: 'bottom',
  widgets: WIDGETS.map((w) => w.k), hidden: [], homeStats: ['avg', 'debt', 'streak', 'cons'],
  fields: { latency: true, interruptions: true, factors: true, env: true, dream: true, tags: true, notes: true },
  tags: TAGS.slice(), remind: false, remindLead: 30, backupDays: 7, onboarded: false
};
const FS = { s: 0.94, m: 1, l: 1.1 };
const Ctx = createContext(null);

function sane(v) {
  const o = { ...DEFAULTS, ...(v && typeof v === 'object' && !Array.isArray(v) ? v : {}) };
  ['widgets', 'hidden', 'homeStats', 'tags'].forEach((k) => { if (!Array.isArray(o[k])) o[k] = DEFAULTS[k].slice(); });
  const known = WIDGETS.map((w) => w.k);
  o.widgets = [...o.widgets.filter((k) => known.includes(k)), ...known.filter((k) => !o.widgets.includes(k))];
  o.fields = { ...DEFAULTS.fields, ...(o.fields && typeof o.fields === 'object' ? o.fields : {}) };
  ['goalHours', 'bedMin', 'wakeMin', 'weekStart', 'remindLead', 'backupDays'].forEach((k) => { if (!Number.isFinite(o[k])) o[k] = DEFAULTS[k]; });
  return o;
}

export function SettingsProvider({ children }) {
  const [s, setS] = useState(() => sane(storage.get('settings', {})));
  const [sys, setSys] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const m = window.matchMedia('(prefers-color-scheme: dark)');
    const f = (e) => setSys(e.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  const theme = s.theme === 'system' ? (sys ? 'dark' : 'light') : s.theme;
  useEffect(() => {
    const r = document.documentElement;
    r.dataset.theme = theme;
    r.dataset.accent = s.accent;
    r.dataset.density = s.density;
    r.dataset.radius = s.radius;
    r.style.setProperty('--fs', FS[s.fontSize] || 1);
    r.classList.toggle('rm', !!s.reduceMotion);
    hap.on = !!s.haptics;
    snd.on = !!s.sound;
    const mc = document.querySelector('meta[name=theme-color]');
    if (mc) mc.setAttribute('content', theme === 'dark' ? '#0f1717' : '#f6f4ef');
    storage.set('settings', s);
  }, [s, theme]);
  const set = useCallback((p) => setS((o) => ({ ...o, ...p })), []);
  const reset = useCallback(() => setS(sane({})), []);
  const replace = useCallback((v) => setS(sane(v)), []);
  const value = useMemo(() => ({ s, set, reset, replace, theme }), [s, set, reset, replace, theme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useSettings = () => useContext(Ctx);

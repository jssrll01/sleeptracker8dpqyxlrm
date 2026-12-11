import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { storage } from '../utils/storage';
import { uid } from '../utils/misc';

const Ctx = createContext(null);

export const clean = (s) => {
  if (!s || typeof s !== 'object' || typeof s.id !== 'string') return null;
  if (!Number.isFinite(s.bed) || !Number.isFinite(s.wake) || s.wake <= s.bed) return null;
  return {
    ...s,
    type: s.type === 'nap' ? 'nap' : 'night',
    dur: Math.round((s.wake - s.bed) / 60000),
    quality: +s.quality || 3,
    mood: +s.mood || 3,
    energy: +s.energy || 3,
    latency: Number.isFinite(s.latency) ? s.latency : null,
    interruptions: +s.interruptions || 0,
    factors: s.factors && typeof s.factors === 'object' ? s.factors : {},
    tags: Array.isArray(s.tags) ? s.tags : [],
    notes: typeof s.notes === 'string' ? s.notes : ''
  };
};

export function DataProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    const raw = storage.get('sessions', []);
    return Array.isArray(raw) ? raw.map(clean).filter(Boolean) : [];
  });
  const ref = useRef(sessions);
  ref.current = sessions;
  useEffect(() => { storage.set('sessions', sessions); }, [sessions]);
  const add = useCallback((d) => {
    const n = clean({ ...d, id: uid(), createdAt: Date.now() });
    if (n) setSessions((p) => [n, ...p]);
    return n;
  }, []);
  const update = useCallback((id, p) => setSessions((l) => l.map((x) => (x.id === id ? clean({ ...x, ...p }) : x)).filter(Boolean)), []);
  const remove = useCallback((id) => {
    const it = ref.current.find((x) => x.id === id);
    setSessions((l) => l.filter((x) => x.id !== id));
    return it;
  }, []);
  const restore = useCallback((it) => { if (it) setSessions((l) => (l.some((x) => x.id === it.id) ? l : [it, ...l])); }, []);
  const replaceAll = useCallback((list) => setSessions((Array.isArray(list) ? list : []).map(clean).filter(Boolean)), []);
  const value = useMemo(() => ({ sessions, add, update, remove, restore, replaceAll }), [sessions, add, update, remove, restore, replaceAll]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useData = () => useContext(Ctx);

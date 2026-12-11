import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { storage } from '../utils/storage';
import { useData } from './DataContext';
import { useToast } from './ToastContext';

const DEF = { timer: null, wind: { date: '', done: [] }, windItems: null, challenges: {}, seen: [], freezes: [], lastBackup: 0, backupSnooze: 0, remindDay: '' };
const Ctx = createContext(null);

function sane(v) {
  const m = { ...DEF, ...(v && typeof v === 'object' && !Array.isArray(v) ? v : {}) };
  if (!Array.isArray(m.seen)) m.seen = [];
  if (!Array.isArray(m.freezes)) m.freezes = [];
  if (!m.challenges || typeof m.challenges !== 'object' || Array.isArray(m.challenges)) m.challenges = {};
  if (!m.wind || !Array.isArray(m.wind.done)) m.wind = { date: '', done: [] };
  if (m.windItems != null && !Array.isArray(m.windItems)) m.windItems = null;
  if (m.timer && !Number.isFinite(m.timer.start)) m.timer = null;
  return m;
}

export function ExtrasProvider({ children }) {
  const { remove, restore } = useData();
  const { push } = useToast();
  const [x, setX] = useState(() => sane(storage.get('extras', {})));
  useEffect(() => { storage.set('extras', x); }, [x]);
  const set = useCallback((p) => setX((o) => ({ ...o, ...p })), []);
  const replace = useCallback((v) => setX(sane(v)), []);
  const trash = useRef([]), redoS = useRef([]);
  const [tk, tick] = useState(0);
  const undo = useCallback(() => {
    const it = trash.current.pop();
    if (!it) return;
    restore(it); redoS.current.push(it); tick((n) => n + 1);
  }, [restore]);
  const redo = useCallback(() => {
    const it = redoS.current.pop();
    if (!it) return;
    remove(it.id); trash.current.push(it); tick((n) => n + 1);
  }, [remove]);
  const del = useCallback((id) => {
    const it = remove(id);
    if (!it) return;
    trash.current.push(it); redoS.current = []; tick((n) => n + 1);
    push({ text: 'Entry deleted', tone: 'info', action: { label: 'Undo', onClick: undo } });
  }, [remove, push, undo]);
  const value = useMemo(() => ({
    x, set, replace, del, undo, redo, canUndo: trash.current.length > 0, canRedo: redoS.current.length > 0
  }), [x, set, replace, del, undo, redo, tk]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useExtras = () => useContext(Ctx);

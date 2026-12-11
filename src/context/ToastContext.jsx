import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Check, AlertTriangle, Info } from 'lucide-react';
import { uid, haptic } from '../utils/misc';
import { useSettings } from './SettingsContext';

const Ctx = createContext(null);
const IC = { success: Check, error: AlertTriangle, info: Info };

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const { s } = useSettings();
  const dismiss = useCallback((id) => {
    setList((l) => l.map((t) => (t.id === id ? { ...t, out: true } : t)));
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 220);
  }, []);
  const push = useCallback((t) => {
    const id = uid();
    setList((l) => [...l.slice(-2), { tone: 'success', ...t, id }]);
    haptic(12);
    setTimeout(() => dismiss(id), t.action ? 6000 : 3500);
    return id;
  }, [dismiss]);
  const value = useMemo(() => ({ push, dismiss }), [push, dismiss]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={'toasts pos-' + (s.toastPos === 'top' ? 'top' : 'bottom')} aria-live="polite">
        {list.map((t) => {
          const I = IC[t.tone] || Info;
          return (
            <div key={t.id} className={'toast' + (t.out ? ' out' : '')} role="status">
              <I size={18} />
              <span>{t.text}</span>
              {t.action && <button type="button" className="toast-act" onClick={() => { t.action.onClick(); dismiss(t.id); }}>{t.action.label}</button>}
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Sunrise, X } from 'lucide-react';
import { useExtras } from '../context/ExtrasContext';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { Btn } from './ui/Controls';
import { fmtTs, pad } from '../utils/time';

const el = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return Math.floor(t / 3600) + ':' + pad(Math.floor(t / 60) % 60) + ':' + pad(t % 60); };

export default function SleepTimer() {
  const { x, set } = useExtras();
  const { push } = useToast();
  const { s } = useSettings();
  const nav = useNavigate();
  const [now, setNow] = useState(Date.now());
  const t = x.timer;
  useEffect(() => {
    if (!t) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [t]);
  const stop = () => {
    const end = Date.now();
    set({ timer: null });
    if (end - t.start < 600000) { push({ text: 'Less than 10 minutes, so nothing was logged', tone: 'info' }); return; }
    nav('/log?from=' + t.start + '&to=' + end + '&type=' + t.type);
  };
  return (
    <section className="card">
      <h2>Sleep timer</h2>
      {t ? (
        <div className="stack">
          <div className="row">
            <span className="rowi-ic pulse">{t.type === 'nap' ? <Sun size={20} /> : <Moon size={20} />}</span>
            <div className="grow"><b className="big mono">{el(now - t.start)}</b>
              <p className="muted small">{t.type === 'nap' ? 'Nap' : 'Sleep'} started at {fmtTs(t.start, s.h24)}</p></div>
          </div>
          <div className="grid2">
            <Btn variant="ghost" icon={X} onClick={() => { set({ timer: null }); push({ text: 'Timer cancelled', tone: 'info' }); }}>Cancel</Btn>
            <Btn icon={Sunrise} onClick={stop}>Wake up</Btn>
          </div>
        </div>
      ) : (
        <div className="stack">
          <p className="muted small">Tap Start when you get into bed. Tap Wake up in the morning and the times are filled in for you.</p>
          <div className="grid2">
            <Btn variant="soft" icon={Sun} onClick={() => set({ timer: { start: Date.now(), type: 'nap' } })}>Start nap</Btn>
            <Btn icon={Moon} onClick={() => set({ timer: { start: Date.now(), type: 'night' } })}>Start sleep</Btn>
          </div>
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, ListChecks } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { suggestBed, nextAt } from '../utils/stats';
import { fmtDur, fmtMin } from '../utils/time';
import { Btn } from './ui/Controls';

export default function Countdown({ p }) {
  const { s } = useSettings();
  const nav = useNavigate();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(id); }, []);
  const sug = suggestBed(s, p);
  const left = Math.round((nextAt(sug.min, now) - now) / 60000);
  const pct = left > 0 ? Math.max(0, 1 - left / 960) : 1;
  return (
    <section className="card stack">
      <div className="srow" style={{ padding: 0 }}>
        <div className="srow-t"><span className="muted small">Suggested bedtime</span><b className="big">{fmtMin(sug.min, s.h24)}</b></div>
        <span className="rowi-ic"><BedDouble size={20} /></span>
      </div>
      <div className="stack" style={{ gap: 6 }}>
        <div className="srow" style={{ padding: 0 }}>
          <span className="small">{left > 0 ? 'In ' + fmtDur(left) : left === 0 ? 'Now' : 'Passed ' + fmtDur(-left) + ' ago'}</span>
          <span className="small muted">Wake goal {fmtMin(s.wakeMin, s.h24)}</span>
        </div>
        <div className="prog"><i style={{ transform: 'scaleX(' + pct + ')' }} /></div>
      </div>
      <p className="muted small">Based on your {s.goalHours} hour goal and about {sug.lat} minutes to fall asleep{sug.extra ? ', plus ' + sug.extra + ' minutes to recover sleep debt' : ''}.</p>
      <Btn variant="soft" icon={ListChecks} onClick={() => nav('/tools?t=wind')}>Start wind-down</Btn>
    </section>
  );
}

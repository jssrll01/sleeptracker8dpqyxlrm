import { useRef } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useExtras } from '../context/ExtrasContext';
import { useAchievements } from '../hooks/useStats';
import { Btn } from './ui/Controls';
import { Sheet } from './ui/Overlay';

export default function Celebration() {
  const { s } = useSettings();
  const { x, set } = useExtras();
  const { list } = useAchievements();
  const done = list.filter((a) => a.done);
  const fresh = done.filter((a) => !x.seen.includes(a.id));
  const last = useRef([]);
  if (fresh.length) last.current = fresh;
  const close = () => set({ seen: [...new Set([...x.seen, ...done.map((a) => a.id)])] });
  const shown = last.current;
  return (
    <Sheet open={s.onboarded && fresh.length > 0} onClose={close} title={shown.length > 1 ? shown.length + ' achievements unlocked' : 'Achievement unlocked'}
      footer={<Btn onClick={close}>Continue</Btn>}>
      <div className="list">
        {shown.slice(0, 6).map((a, i) => {
          const I = a.i;
          return (
            <div key={a.id} className="crow rise" style={{ '--i': i }}>
              <span className="state-ic pop"><I size={26} /></span>
              <div><b>{a.t}</b><p className="muted small">{a.d}</p></div>
            </div>
          );
        })}
        {shown.length > 6 && <p className="muted small">And {shown.length - 6} more on the Goals page.</p>}
      </div>
    </Sheet>
  );
}

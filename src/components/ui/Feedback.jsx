import { useEffect, useState } from 'react';
import { Btn } from './Controls';

export function StateView({ icon: Icon, title, text, action, onAction, tone = 'neutral' }) {
  return (
    <div className={'state state-' + tone}>
      <div className="state-ic"><Icon size={28} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && <Btn variant="soft" onClick={onAction}>{action}</Btn>}
    </div>
  );
}

export function Ring({ value, max = 100, size = 132, stroke = 10, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const [p, setP] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => setP(Math.min(1, value / max)));
    return () => cancelAnimationFrame(t);
  }, [value, max]);
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeWidth={stroke} strokeDasharray={c}
          strokeDashoffset={c * (1 - p)} transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
      </svg>
      <div className="ring-c">{children}</div>
    </div>
  );
}

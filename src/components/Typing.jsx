import { useEffect, useState } from 'react';
import { useSettings } from '../context/SettingsContext';

export default function Typing({ text, speed = 20 }) {
  const { s } = useSettings();
  const reduce = s.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) { setN(text.length); return undefined; }
    setN(0);
    const id = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(id); return v; } return v + 1; }), speed);
    return () => clearInterval(id);
  }, [text, speed, reduce]);
  return (
    <span className="typewrap" aria-label={text}>
      <span className="ghost" aria-hidden="true">{text}</span>
      <span className={'typed typing' + (n >= text.length ? ' done' : '')} aria-hidden="true">{text.slice(0, n)}</span>
    </span>
  );
}

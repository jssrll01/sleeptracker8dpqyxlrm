import { useEffect, useState } from 'react';
import { useSettings } from '../context/SettingsContext';

export function useCountUp(target, dur = 700) {
  const { s } = useSettings();
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce = s.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setV(target); return undefined; }
    let raf, t0;
    const f = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / dur);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [target, dur, s.reduceMotion]);
  return v;
}

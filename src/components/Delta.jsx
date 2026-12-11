import { TrendingUp, TrendingDown } from 'lucide-react';

export default function Delta({ cur, prev, fmt = (v) => String(v), higherIsBetter = true }) {
  if (cur == null || prev == null || !Number.isFinite(cur - prev)) return null;
  const d = cur - prev;
  if (Math.round(d) === 0) return <span className="delta">No change</span>;
  const good = higherIsBetter ? d > 0 : d < 0;
  const I = d > 0 ? TrendingUp : TrendingDown;
  return <span className={'delta ' + (good ? 'up' : 'down')}><I size={14} />{fmt(Math.abs(d))}</span>;
}

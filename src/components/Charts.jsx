import { slope } from '../utils/stats';

const W = 320;
const lbl = (n, i) => n <= 7 || i % Math.ceil(n / 7) === 0;

export function BarChart({ data, goalMin, h = 150, valueKey = 'min', label = 'Sleep duration chart' }) {
  const n = data.length || 1, bw = W / n, base = h - 18;
  const max = Math.max(goalMin ? goalMin * 1.25 : 0, 60, ...data.map((d) => d[valueKey] || 0));
  const y = (v) => base - (v / max) * (base - 10);
  return (
    <svg className="chart" viewBox={'0 0 ' + W + ' ' + h} role="img" aria-label={label}>
      {goalMin ? <line className="gl" x1="0" x2={W} y1={y(goalMin)} y2={y(goalMin)} /> : null}
      {data.map((d, i) => {
        const v = d[valueKey] || 0, w = bw * 0.62, x = i * bw + (bw - w) / 2, hh = v ? Math.max(3, base - y(v)) : 0;
        return (
          <g key={d.key}>
            {hh > 0 && <rect className={'cb' + (goalMin && v < goalMin ? ' low' : '')} style={{ '--i': i }} x={x} y={base - hh} width={w} height={hh} rx={Math.min(4, w / 2)} />}
            {lbl(n, i) && <text className="gt" x={x + w / 2} y={h - 4} textAnchor="middle">{d.label}</text>}
          </g>
        );
      })}
      {goalMin ? <text className="gt" x={W - 2} y={y(goalMin) - 4} textAnchor="end">Goal</text> : null}
    </svg>
  );
}

export function LineChart({ data, goalMin, h = 150, valueKey = 'min', label = 'Sleep trend chart' }) {
  const n = data.length, base = h - 18;
  const pts = data.map((d, i) => ({ i, v: d[valueKey] || 0 })).filter((p) => p.v > 0);
  if (pts.length < 2) return <p className="muted small">Log at least two nights in this range to draw a line.</p>;
  const max = Math.max(goalMin ? goalMin * 1.25 : 0, 60, ...pts.map((p) => p.v));
  const x = (i) => (n <= 1 ? W / 2 : 10 + (i * (W - 20)) / (n - 1));
  const y = (v) => base - (v / max) * (base - 10);
  const line = pts.map((p, k) => (k ? 'L' : 'M') + x(p.i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(' ');
  const area = line + ' L' + x(pts[pts.length - 1].i).toFixed(1) + ' ' + base + ' L' + x(pts[0].i).toFixed(1) + ' ' + base + ' Z';
  const tr = slope(data.map((d) => ({ min: d[valueKey] || 0 })));
  return (
    <svg className="chart" viewBox={'0 0 ' + W + ' ' + h} role="img" aria-label={label}>
      {goalMin ? <line className="gl" x1="0" x2={W} y1={y(goalMin)} y2={y(goalMin)} /> : null}
      <path className="ar" d={area} />
      {tr && <line className="tl" x1={x(0)} x2={x(n - 1)} y1={y(Math.max(0, tr.b))} y2={y(Math.max(0, tr.b + tr.m * (n - 1)))} />}
      <path className="ln" d={line} pathLength="1" />
      {pts.map((p) => <circle key={p.i} className="dt" cx={x(p.i)} cy={y(p.v)} r="3" />)}
      {data.map((d, i) => (lbl(n, i) ? <text key={d.key} className="gt" x={x(i)} y={h - 4} textAnchor="middle">{d.label}</text> : null))}
      {goalMin ? <text className="gt" x={W - 2} y={y(goalMin) - 4} textAnchor="end">Goal</text> : null}
    </svg>
  );
}

export function Heatmap({ cells, label = 'Sleep score heatmap' }) {
  const lv = (v) => (v == null ? '' : v >= 85 ? 'l4' : v >= 70 ? 'l3' : v >= 50 ? 'l2' : 'l1');
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="heat" role="img" aria-label={label}>
        {cells.map((c, i) => <i key={c.key} className={c.v === -1 ? 'fut' : lv(c.v)} title={c.v > 0 ? c.key + ': ' + c.v : c.key} style={{ animationDelay: Math.min(i, 90) * 5 + 'ms' }} />)}
      </div>
      <div className="legend"><span>Poor</span><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /><span>Healthy</span></div>
    </div>
  );
}

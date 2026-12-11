import { useRef } from 'react';
import { Loader2, Star, Minus, Plus } from 'lucide-react';
import { haptic } from '../../utils/misc';

export function Btn({ variant = 'primary', icon: Icon, loading, children, className = '', onClick, disabled, ...p }) {
  const ref = useRef(null);
  const down = (e) => {
    const b = ref.current;
    if (!b || disabled || loading) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s);
    setTimeout(() => s.remove(), 600);
  };
  return (
    <button ref={ref} type="button" className={'btn btn-' + variant + ' ' + className} disabled={disabled || loading}
      onPointerDown={down} onClick={(e) => { haptic(8); if (onClick) onClick(e); }} {...p}>
      {loading ? <Loader2 size={18} className="spin" /> : Icon ? <Icon size={18} /> : null}
      {children && <span>{children}</span>}
    </button>
  );
}

export const Badge = ({ tone = 'neutral', children }) => <span className={'badge badge-' + tone}>{children}</span>;

export function Chip({ on, onClick, icon: Icon, children }) {
  return (
    <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={!!on} onClick={() => { haptic(6); onClick(); }}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!checked} aria-label={label} className={'toggle' + (checked ? ' on' : '')}
      onClick={() => { haptic(8); onChange(!checked); }}><i /></button>
  );
}

export function Slider({ value, min, max, step = 1, onChange, label, format = (v) => v }) {
  const ref = useRef(null);
  const pct = ((value - min) / (max - min)) * 100;
  const setFrom = (x) => {
    const r = ref.current.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (x - r.left) / r.width));
    let v = Math.round((min + t * (max - min)) / step) * step;
    v = Math.min(max, Math.max(min, +v.toFixed(4)));
    if (v !== value) onChange(v);
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); setFrom(e.clientX); };
  const move = (e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setFrom(e.clientX); };
  const key = (e) => {
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
    if (d) { e.preventDefault(); onChange(Math.min(max, Math.max(min, +(value + d).toFixed(4)))); }
  };
  return (
    <div ref={ref} className="slider" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max}
      aria-valuenow={value} aria-valuetext={String(format(value))} onPointerDown={down} onPointerMove={move} onKeyDown={key}>
      <div className="slider-fill" style={{ transform: 'scaleX(' + pct / 100 + ')' }} />
      <div className="slider-thumb" style={{ left: pct + '%' }} />
    </div>
  );
}

export function Tabs({ value, options, onChange, label }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  const key = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
      onChange(options[n].value);
    }
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={key} style={{ '--n': options.length, '--i': i }}>
      <span className="tabs-ind" />
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} tabIndex={o.value === value ? 0 : -1}
          className="tab" onClick={() => { haptic(6); onChange(o.value); }}>{o.label}</button>
      ))}
    </div>
  );
}

export function Rating({ value, onChange, icon: Icon = Star, label }) {
  return (
    <div className="rating" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={n + ' of 5'}
          className={'rate' + (value >= n ? ' on' : '')} onClick={() => { haptic(6); onChange(n); }}><Icon size={22} /></button>
      ))}
    </div>
  );
}

export function Stepper({ value, onChange, min = 0, max = 10, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="icon-btn" aria-label="Decrease" disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={20} /></button>
      <b>{value}</b>
      <button type="button" className="icon-btn" aria-label="Increase" disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={20} /></button>
    </div>
  );
}

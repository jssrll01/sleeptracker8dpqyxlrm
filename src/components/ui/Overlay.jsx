import { useEffect, useRef, useState } from 'react';
import { X, ChevronDown, ChevronLeft, ChevronRight, Check, CalendarDays, Clock } from 'lucide-react';
import { Btn } from './Controls';
import { dkey, parseKey, fmtMin, fmtDate, pad } from '../../utils/time';

export function Sheet({ open, onClose, title, children, footer }) {
  const [mounted, setMounted] = useState(open);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setShow(true)));
      return () => cancelAnimationFrame(r);
    }
    setShow(false);
    const t = setTimeout(() => setMounted(false), 300);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const f = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [open, onClose]);
  if (!mounted) return null;
  return (
    <div className={'overlay' + (show ? ' show' : '')} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-grip" />
        {title && (
          <div className="sheet-head">
            <h2>{title}</h2>
            <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><X size={20} /></button>
          </div>
        )}
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Confirm({ open, title, text, confirmLabel = 'Confirm', danger, onConfirm, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} footer={
      <>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Btn>
      </>
    }>
      <p className="muted">{text}</p>
    </Sheet>
  );
}

export function Select({ value, options, onChange, label, icon: Icon }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef(null);
  const cur = options.find((o) => o.value === value) || options[0];
  useEffect(() => {
    if (!open) return undefined;
    const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', f);
    return () => document.removeEventListener('pointerdown', f);
  }, [open]);
  const pick = (o) => { onChange(o.value); setOpen(false); };
  const key = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); setHi(Math.max(0, options.indexOf(cur))); setOpen(true); return;
    }
    if (!open) return;
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => (h + 1) % options.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => (h - 1 + options.length) % options.length); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[hi]); }
  };
  return (
    <div className="select" ref={ref}>
      <button type="button" className="field" aria-haspopup="listbox" aria-expanded={open} aria-label={label}
        onClick={() => { setHi(Math.max(0, options.indexOf(cur))); setOpen((o) => !o); }} onKeyDown={key}>
        {Icon && <Icon size={18} />}<span>{cur && cur.label}</span><ChevronDown size={18} className="chev" />
      </button>
      {open && (
        <ul className="menu" role="listbox">
          {options.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value}
              className={'menu-item' + (i === hi ? ' hi' : '') + (o.value === value ? ' sel' : '')} onClick={() => pick(o)}>
              {o.label}{o.value === value && <Check size={16} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DatePicker({ value, onChange, max, weekStart = 0, dateFmt = 'short', label }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ y: 2000, m: 0 });
  const openIt = () => { const d = parseKey(value); setV({ y: d.getFullYear(), m: d.getMonth() }); setOpen(true); };
  const first = new Date(v.y, v.m, 1);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const days = new Date(v.y, v.m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const today = dkey(Date.now());
  const mx = max || today;
  const shift = (n) => setV((o) => { const d = new Date(o.y, o.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  return (
    <>
      <button type="button" className="field" aria-label={label} onClick={openIt}>
        <CalendarDays size={18} /><span>{fmtDate(parseKey(value).getTime(), dateFmt)}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Select date">
        <div className="cal-head">
          <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={20} /></button>
          <b>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
          <button type="button" className="icon-btn" aria-label="Next month" onClick={() => shift(1)}><ChevronRight size={20} /></button>
        </div>
        <div className="cal">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className="cal-w">{new Date(2024, 0, 7 + ((i + weekStart) % 7)).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={'b' + i} />;
            const k = dkey(new Date(v.y, v.m, d));
            return (
              <button key={k} type="button" disabled={k > mx} className={'cal-d' + (k === value ? ' sel' : '') + (k === today ? ' today' : '')}
                onClick={() => { onChange(k); setOpen(false); }}>{d}</button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}

export function TimePicker({ value, onChange, h24, label, step = 5 }) {
  const [open, setOpen] = useState(false);
  const [t, setT] = useState(value);
  const ref = useRef(null);
  const hr = Math.floor(t / 60), mn = t % 60, pm = hr >= 12;
  const curH = h24 ? hr : (hr % 12 === 0 ? 12 : hr % 12);
  const hours = h24 ? Array.from({ length: 24 }, (_, i) => i) : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const mins = Array.from({ length: 60 / step }, (_, i) => i * step);
  useEffect(() => {
    if (!open) return undefined;
    const id = setTimeout(() => {
      if (!ref.current) return;
      ref.current.querySelectorAll('.tp-col').forEach((c) => {
        const s = c.querySelector('.sel');
        if (s) c.scrollTop = s.offsetTop - c.clientHeight / 2 + s.clientHeight / 2;
      });
    }, 320);
    return () => clearTimeout(id);
  }, [open]);
  const openIt = () => { setT((Math.round(value / step) * step) % 1440); setOpen(true); };
  const setHour = (h) => setT(h24 ? h * 60 + mn : ((h % 12) + (pm ? 12 : 0)) * 60 + mn);
  return (
    <>
      <button type="button" className="field" aria-label={label} onClick={openIt}>
        <Clock size={18} /><span>{fmtMin(value, h24)}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={label || 'Select time'}
        footer={<Btn onClick={() => { onChange(t); setOpen(false); }}>Done</Btn>}>
        <div className="tp" ref={ref}>
          <div className="tp-col" aria-label="Hour">
            {hours.map((h) => <button key={h} type="button" className={'tp-i' + (h === curH ? ' sel' : '')} onClick={() => setHour(h)}>{pad(h)}</button>)}
          </div>
          <div className="tp-col" aria-label="Minute">
            {mins.map((m) => <button key={m} type="button" className={'tp-i' + (m === mn ? ' sel' : '')} onClick={() => setT(hr * 60 + m)}>{pad(m)}</button>)}
          </div>
          {!h24 && (
            <div className="tp-col" aria-label="AM or PM">
              {['AM', 'PM'].map((x, i) => (
                <button key={x} type="button" className={'tp-i' + (pm === (i === 1) ? ' sel' : '')}
                  onClick={() => setT(((hr % 12) + (i === 1 ? 12 : 0)) * 60 + mn)}>{x}</button>
              ))}
            </div>
          )}
        </div>
      </Sheet>
    </>
  );
}

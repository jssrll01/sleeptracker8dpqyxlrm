import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Search, Inbox, Heart, Pencil, Trash2, Undo2, Redo2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useExtras } from '../context/ExtrasContext';
import { useGoal } from '../hooks/useStats';
import { FACTORS } from '../data/constants';
import { explain, score, status } from '../utils/sleep';
import { fmtDate, fmtDur, fmtTs } from '../utils/time';
import { tempLabel } from './Log';
import { Badge, Btn, Chip, Tabs } from '../components/ui/Controls';
import { Select, Sheet } from '../components/ui/Overlay';
import { StateView } from '../components/ui/Feedback';

const SORTS = [
  { value: 'new', label: 'Newest first' }, { value: 'old', label: 'Oldest first' },
  { value: 'long', label: 'Longest first' }, { value: 'score', label: 'Best score first' }
];
const BY = {
  new: (a, b) => b.x.wake - a.x.wake, old: (a, b) => a.x.wake - b.x.wake, long: (a, b) => b.x.dur - a.x.dur,
  score: (a, b) => (b.sc ? b.sc.total : -1) - (a.sc ? a.sc.total : -1)
};
const ENV_L = { quiet: 'quiet', some: 'some noise', loud: 'loud', dark: 'dark', dim: 'dim', bright: 'bright' };

function SwipeRow({ i, onOpen, onDelete, children }) {
  const [dx, setDx] = useState(0);
  const [drag, setDrag] = useState(false);
  const st = useRef(null), moved = useRef(false);
  const down = (e) => { st.current = { x: e.clientX, y: e.clientY, lock: null }; moved.current = false; };
  const move = (e) => {
    const o = st.current;
    if (!o) return;
    const ddx = e.clientX - o.x, ddy = e.clientY - o.y;
    if (o.lock === null && (Math.abs(ddx) > 8 || Math.abs(ddy) > 8)) {
      o.lock = Math.abs(ddx) > Math.abs(ddy) ? 'x' : 'y';
      if (o.lock === 'x') { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } setDrag(true); }
    }
    if (o.lock === 'x') { moved.current = true; setDx(Math.min(0, ddx)); }
  };
  const up = () => {
    st.current = null; setDrag(false);
    if (dx < -110) { setDx(-600); setTimeout(onDelete, 180); } else setDx(0);
  };
  return (
    <div className="swipe rise" style={{ '--i': i }}>
      <div className="swipe-bg" style={{ opacity: dx < 0 ? 1 : 0 }} aria-hidden="true"><Trash2 size={20} /></div>
      <button type="button" className={'rowi' + (drag ? ' drag' : '')} style={{ transform: 'translateX(' + dx + 'px)' }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClick={() => { if (!moved.current) onOpen(); }}>{children}</button>
    </div>
  );
}

export default function History() {
  const { s } = useSettings();
  const { sessions, update } = useData();
  const { del, undo, redo, canUndo, canRedo } = useExtras();
  const goal = useGoal();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [tag, setTag] = useState('');
  const [sort, setSort] = useState('new');
  const [sel, setSel] = useState(null);
  const keep = useRef(null);
  const used = useMemo(() => [...new Set(sessions.flatMap((x) => x.tags || []))], [sessions]);
  const rows = useMemo(() => {
    const text = q.trim().toLowerCase();
    let r = sessions.map((x) => { const sc = score(x, goal); return { x, sc, st: sc ? status(sc.total) : null }; });
    if (type === 'fav') r = r.filter((o) => o.x.favorite);
    else if (type !== 'all') r = r.filter((o) => o.x.type === type);
    if (tag) r = r.filter((o) => (o.x.tags || []).includes(tag));
    if (text) r = r.filter((o) => [o.x.notes, o.x.dream || '', (o.x.tags || []).join(' '), fmtDate(o.x.wake, s.dateFmt), o.st ? o.st.label : 'nap'].join(' ').toLowerCase().includes(text));
    return r.sort(BY[sort]);
  }, [sessions, q, type, tag, sort, goal, s.dateFmt]);
  const cur = sel ? sessions.find((x) => x.id === sel) : null;
  if (cur) keep.current = cur;
  const view = cur || keep.current;
  const vsc = view ? score(view, goal) : null;
  const vst = vsc ? status(vsc.total) : null;
  const vf = view ? FACTORS.filter((f) => view.factors && view.factors[f.k]) : [];
  return (
    <>
      <header className="hdr">
        <div className="ph"><h1>History</h1><p className="muted small">{sessions.length} {sessions.length === 1 ? 'record' : 'records'} on this device</p></div>
        <div className="row" style={{ gap: 4 }}>
          <button type="button" className="icon-btn" aria-label="Undo delete" disabled={!canUndo} onClick={undo}><Undo2 size={20} /></button>
          <button type="button" className="icon-btn" aria-label="Redo delete" disabled={!canRedo} onClick={redo}><Redo2 size={20} /></button>
        </div>
      </header>
      {sessions.length === 0 ? (
        <div className="card"><StateView icon={Inbox} title="No records yet" text="Your logged nights and naps will appear here."
          action="Log sleep" onAction={() => nav('/log')} /></div>
      ) : (
        <>
          <div className="field" style={{ gap: 10 }}>
            <Search size={18} className="muted" />
            <input style={{ flex: 1, border: 0, background: 'none', color: 'inherit', font: 'inherit', outline: 'none', minWidth: 0 }}
              value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes, dreams, tags, status" aria-label="Search records" />
          </div>
          <Tabs label="Filter by type" value={type} onChange={setType}
            options={[{ value: 'all', label: 'All' }, { value: 'night', label: 'Nights' }, { value: 'nap', label: 'Naps' }, { value: 'fav', label: 'Saved' }]} />
          <Select label="Sort records" value={sort} options={SORTS} onChange={setSort} />
          {used.length > 0 && <div className="chips">{used.map((t) => <Chip key={t} on={tag === t} onClick={() => setTag(tag === t ? '' : t)}>{t}</Chip>)}</div>}
          {rows.length === 0 ? (
            <div className="card"><StateView icon={Search} title="No matches" text="Nothing fits your search or filters."
              action="Clear filters" onAction={() => { setQ(''); setType('all'); setTag(''); }} /></div>
          ) : (
            <>
              <p className="muted small">Swipe a record left to delete it. You can undo.</p>
              <div className="list">
                {rows.map((o, i) => (
                  <SwipeRow key={o.x.id} i={Math.min(i, 10)} onOpen={() => setSel(o.x.id)} onDelete={() => del(o.x.id)}>
                    <span className="rowi-ic">{o.x.type === 'nap' ? <Sun size={20} /> : <Moon size={20} />}</span>
                    <span className="grow">
                      <b>{fmtDate(o.x.wake, s.dateFmt)}{o.x.favorite ? ' ' : ''}</b>
                      {o.x.favorite && <Heart size={14} style={{ marginLeft: 6, color: 'var(--accent)', verticalAlign: -2 }} />}
                      <span className="muted small" style={{ display: 'block' }}>{fmtTs(o.x.bed, s.h24)} to {fmtTs(o.x.wake, s.h24)}</span>
                    </span>
                    <span className="rt"><b>{fmtDur(o.x.dur)}</b>{o.st ? <Badge tone={o.st.tone}>{o.sc.total}</Badge> : <Badge>Nap</Badge>}</span>
                  </SwipeRow>
                ))}
              </div>
            </>
          )}
        </>
      )}
      <Sheet open={!!cur} onClose={() => setSel(null)} title={view ? fmtDate(view.wake, s.dateFmt) : ''}
        footer={view && (
          <>
            <Btn variant="danger" icon={Trash2} onClick={() => { const id = view.id; setSel(null); del(id); }}>Delete</Btn>
            <Btn variant="soft" icon={Pencil} onClick={() => nav('/log?edit=' + view.id)}>Edit</Btn>
          </>
        )}>
        {view && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div><b className="big">{fmtDur(view.dur)}</b><p className="muted small">{fmtTs(view.bed, s.h24)} to {fmtTs(view.wake, s.h24)}</p></div>
              <button type="button" className={'chip' + (view.favorite ? ' on' : '')} aria-pressed={!!view.favorite}
                onClick={() => update(view.id, { favorite: !view.favorite })}><Heart size={16} />Save</button>
            </div>
            {vst && <div><Badge tone={vst.tone}>{vst.label + ', ' + vsc.total + ' of 100'}</Badge></div>}
            {vsc && (
              <div className="stack" style={{ gap: 12 }}>
                {vsc.parts.map((p) => (
                  <div className="part" key={p.k}>
                    <div><span>{p.k}</span><span className="muted">{Math.round(p.got)} / {p.max}</span></div>
                    <div className="prog"><i style={{ transform: 'scaleX(' + p.got / p.max + ')' }} /></div>
                  </div>
                ))}
              </div>
            )}
            <div className="stack" style={{ gap: 8 }}>{explain(view, goal).map((t, i) => <p key={i} className="small">{t}</p>)}</div>
            <p className="small muted">Quality {view.quality} of 5, mood {view.mood} of 5, energy {view.energy} of 5
              {view.type === 'night' && view.latency != null ? ', ' + view.latency + ' min to fall asleep, woke ' + view.interruptions + ' times' : ''}.</p>
            {view.env && view.type === 'night' && <p className="small muted">Room was {ENV_L[view.env.noise] || 'quiet'}, {ENV_L[view.env.light] || 'dark'}, {tempLabel(view.env.temp, s.tempUnit)}.</p>}
            {vf.length > 0 && <div className="chips">{vf.map((f) => <Badge key={f.k} tone="warn">{f.l}</Badge>)}</div>}
            {(view.tags || []).length > 0 && <div className="chips">{view.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>}
            {view.dream && <div className="fld"><span className="lbl">Dream journal</span><p className="small">{view.dream}</p></div>}
            {view.notes && <div className="fld"><span className="lbl">Notes</span><p className="small">{view.notes}</p></div>}
          </>
        )}
      </Sheet>
    </>
  );
}

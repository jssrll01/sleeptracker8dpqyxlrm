import { useEffect, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, X, Plus, RotateCcw, Play, Square, CloudRain, Waves, Fan, Volume2 } from 'lucide-react';
import { useExtras } from '../context/ExtrasContext';
import { useToast } from '../context/ToastContext';
import { WIND, TIPS } from '../data/content';
import { dkey, fmtDur } from '../utils/time';
import { haptic, snd, tone } from '../utils/misc';
import { SOUNDS, ambientState, playAmbient, setStopTimer, setVolume, stopAmbient, subscribe } from '../utils/audio';
import { Btn, Chip, Slider, Tabs } from '../components/ui/Controls';
import { Select } from '../components/ui/Overlay';
import { Ring } from '../components/ui/Feedback';

const TABS = [{ value: 'wind', label: 'Wind-down' }, { value: 'breathe', label: 'Breathe' }, { value: 'sounds', label: 'Sounds' }, { value: 'tips', label: 'Tips' }];

function WindDown() {
  const { x, set } = useExtras();
  const { push } = useToast();
  const [nw, setNw] = useState('');
  const items = Array.isArray(x.windItems) ? x.windItems : WIND;
  const today = dkey(Date.now());
  const done = x.wind.date === today ? x.wind.done.filter((d) => items.includes(d)) : [];
  const toggle = (it) => {
    const on = done.includes(it);
    const d = on ? done.filter((v) => v !== it) : [...done, it];
    set({ wind: { date: today, done: d } });
    haptic(8);
    if (!on && d.length === items.length) push({ text: 'Wind-down complete. Sleep well.' });
  };
  const addIt = () => { const v = nw.trim().slice(0, 60); if (v && !items.includes(v)) set({ windItems: [...items, v] }); setNw(''); };
  const pct = items.length ? Math.round((done.length / items.length) * 100) : 0;
  return (
    <>
      <section className="card"><div className="hero">
        <Ring value={pct} size={96} stroke={8}><b className="mono">{pct}%</b></Ring>
        <div className="grow"><h2>Tonight</h2><p className="muted small">Work through these in the hour before bed. The list resets each day.</p></div>
      </div></section>
      <section className="card">
        {items.map((it) => (
          <div key={it} className={'check' + (done.includes(it) ? ' on' : '')}>
            <button type="button" className="check-b" aria-pressed={done.includes(it)} onClick={() => toggle(it)}>
              <span className="box">{done.includes(it) && <Check size={16} />}</span><span className="ct">{it}</span>
            </button>
            <button type="button" className="icon-btn" aria-label={'Remove ' + it} onClick={() => set({ windItems: items.filter((v) => v !== it) })}><X size={16} /></button>
          </div>
        ))}
        {!items.length && <p className="muted small">Your checklist is empty. Add a step below.</p>}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <input className="field" value={nw} maxLength={60} placeholder="Add a step" aria-label="New step" onChange={(e) => setNw(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addIt(); }} />
          <Btn variant="soft" icon={Plus} aria-label="Add step" onClick={addIt} />
        </div>
        <Btn variant="ghost" icon={RotateCcw} className="btn-block" style={{ marginTop: 12 }} onClick={() => set({ windItems: null })}>Restore default steps</Btn>
      </section>
    </>
  );
}

const PAT = [
  { k: '478', l: '4-7-8', d: 'Inhale 4, hold 7, exhale 8. Good for falling asleep.', ph: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0]] },
  { k: 'box', l: 'Box', d: 'Four equal four second phases. Steadies a busy mind.', ph: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0], ['Hold', 4, 0]] },
  { k: 'calm', l: 'Calm', d: 'Inhale 4, exhale 6. Simple and relaxing.', ph: [['Breathe in', 4, 1], ['Breathe out', 6, 0]] }
];

function Breathing() {
  const [pk, setPk] = useState('478');
  const [run, setRun] = useState(false);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [cyc, setCyc] = useState(0);
  const pat = PAT.find((p) => p.k === pk);
  useEffect(() => {
    if (!run) return undefined;
    const ph = pat.ph[i];
    setLeft(ph[1]);
    if (snd.on) tone(ph[2] ? 440 : 330, 140, 0.05);
    haptic(15);
    const iv = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    const to = setTimeout(() => { const n = (i + 1) % pat.ph.length; if (n === 0) setCyc((c) => c + 1); setI(n); }, ph[1] * 1000);
    return () => { clearInterval(iv); clearTimeout(to); };
  }, [run, i, pk]);
  const ph = pat.ph[i];
  const scale = run ? (ph[2] ? 1 : 0.55) : 0.55;
  const stop = () => { setRun(false); setI(0); setCyc(0); };
  return (
    <section className="card stack">
      <Tabs label="Breathing pattern" value={pk} onChange={(v) => { setPk(v); stop(); }} options={PAT.map((p) => ({ value: p.k, label: p.l }))} />
      <div className="breath" aria-live="polite">
        <div className="breath-c" style={{ transform: 'scale(' + scale + ')', transitionDuration: (run ? ph[1] : 0.6) + 's' }} />
        <div className="breath-t"><b className="big mono">{run ? left : pat.l}</b><p className="muted small">{run ? ph[0] : 'Ready when you are'}</p></div>
      </div>
      <p className="muted small" style={{ textAlign: 'center' }}>{run ? 'Cycle ' + (cyc + 1) : pat.d}</p>
      <Btn icon={run ? Square : Play} variant={run ? 'ghost' : 'primary'} onClick={() => (run ? stop() : setRun(true))}>{run ? 'Stop' : 'Start'}</Btn>
    </section>
  );
}

const SICON = { rain: CloudRain, ocean: Waves, fan: Fan, white: Volume2 };
const TIMERS = [{ value: 0, label: 'Keep playing' }, { value: 15, label: '15 minutes' }, { value: 30, label: '30 minutes' }, { value: 45, label: '45 minutes' }, { value: 60, label: '1 hour' }, { value: 90, label: '90 minutes' }];

function Sounds() {
  const amb = useSyncExternalStore(subscribe, ambientState);
  const { push } = useToast();
  const [mins, setMins] = useState(30);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!amb.until) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 15000);
    return () => clearInterval(id);
  }, [amb.until]);
  const play = (k) => {
    if (amb.key === k) { stopAmbient(); return; }
    if (playAmbient(k)) { if (mins) setStopTimer(mins); }
    else push({ text: 'Audio is not available in this browser', tone: 'error' });
  };
  const rem = amb.until ? Math.max(1, Math.round((amb.until - Date.now()) / 60000)) : 0;
  return (
    <>
      <section className="card stack">
        <h2>Sleep sounds</h2>
        <p className="muted small">Generated on your device, so they work offline. Tap a sound to play or stop it.</p>
        <div className="tiles">{SOUNDS.map((sd) => {
          const I = SICON[sd.k], on = amb.key === sd.k;
          return <button key={sd.k} type="button" className={'tile' + (on ? ' on' : '')} aria-pressed={on} onClick={() => play(sd.k)}>
            <I size={22} className={on ? 'pulse' : ''} /><b>{sd.l}</b><span className="muted small">{on ? 'Playing' : 'Tap to play'}</span></button>;
        })}</div>
      </section>
      <section className="card stack">
        <div className="fld">
          <div className="srow" style={{ padding: 0 }}><span className="lbl">Volume</span><b>{Math.round(amb.vol * 100)}%</b></div>
          <Slider label="Volume" value={amb.vol} min={0.05} max={1} step={0.05} onChange={setVolume} format={(v) => Math.round(v * 100) + ' percent'} />
        </div>
        <div className="fld"><span className="lbl">Stop after</span>
          <Select label="Stop after" value={mins} options={TIMERS} onChange={(v) => { setMins(v); if (amb.key) setStopTimer(v); }} /></div>
        {amb.key && <p className="muted small">{rem ? 'Stops in about ' + fmtDur(rem) + '.' : 'Plays until you stop it.'}</p>}
        {amb.key && <Btn variant="ghost" icon={Square} onClick={stopAmbient}>Stop sound</Btn>}
      </section>
    </>
  );
}

function TipsLib() {
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(TIPS.map((t) => t.c))];
  const list = TIPS.filter((t) => cat === 'All' || t.c === cat);
  return (
    <>
      <div className="chips">{cats.map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
      <div className="list">{list.map((t, i) => {
        const I = t.i;
        return <div key={t.t} className="card crow rise" style={{ '--i': i }}><span className="rowi-ic"><I size={20} /></span><div><b>{t.t}</b><p className="muted small">{t.d}</p></div></div>;
      })}</div>
    </>
  );
}

export default function Tools() {
  const [sp, setSp] = useSearchParams();
  const t = TABS.some((x) => x.value === sp.get('t')) ? sp.get('t') : 'wind';
  return (
    <>
      <header className="ph"><h1>Sleep tools</h1><p className="muted small">Routines and aids for a calmer bedtime.</p></header>
      <Tabs label="Tool" value={t} onChange={(v) => setSp({ t: v }, { replace: true })} options={TABS} />
      {t === 'wind' && <WindDown />}
      {t === 'breathe' && <Breathing />}
      {t === 'sounds' && <Sounds />}
      {t === 'tips' && <TipsLib />}
    </>
  );
}

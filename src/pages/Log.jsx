import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Star, Smile, Zap, AlertTriangle, Plus } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { FACTORS } from '../data/constants';
import { buildTimes, dkey, fmtDate, fmtDur, minsOf } from '../utils/time';
import { Btn, Chip, Rating, Slider, Stepper, Tabs } from '../components/ui/Controls';
import { DatePicker, TimePicker } from '../components/ui/Overlay';

const NOISE = [['quiet', 'Quiet'], ['some', 'Some noise'], ['loud', 'Loud']];
const LIGHT = [['dark', 'Dark'], ['dim', 'Dim'], ['bright', 'Bright']];
export const tempLabel = (c, unit) => (unit === 'f' ? Math.round((c * 9) / 5 + 32) + '\u00B0F' : c + '\u00B0C');
const nightDate = (bedMin) => { const t = new Date(); return dkey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - (bedMin >= 720 ? 1 : 0))); };

export default function Log() {
  const { s, set } = useSettings();
  const { sessions, add, update } = useData();
  const { push } = useToast();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const ex = sessions.find((x) => x.id === sp.get('edit'));
  const fl = s.fields;
  const [f, setF] = useState(() => {
    const env = { noise: 'quiet', light: 'dark', temp: 20 };
    const base = { quality: 3, mood: 3, energy: 3, latency: 15, interruptions: 0, factors: {}, tags: [], notes: '', dream: '', env };
    if (ex) {
      return {
        ...base, type: ex.type, date: dkey(ex.bed), bed: minsOf(ex.bed), wake: minsOf(ex.wake), quality: ex.quality, mood: ex.mood, energy: ex.energy,
        latency: ex.latency == null ? 15 : ex.latency, interruptions: ex.interruptions || 0, factors: ex.factors || {}, tags: ex.tags || [],
        notes: ex.notes || '', dream: ex.dream || '', env: { ...env, ...(ex.env || {}) }
      };
    }
    const from = Number(sp.get('from')), to = Number(sp.get('to')), nap = sp.get('type') === 'nap';
    if (from > 0 && to > from) return { ...base, type: nap ? 'nap' : 'night', date: dkey(from), bed: minsOf(from), wake: minsOf(to) };
    if (nap) return { ...base, type: 'nap', date: dkey(Date.now()), bed: 840, wake: 870 };
    return { ...base, type: 'night', date: nightDate(s.bedMin), bed: s.bedMin, wake: s.wakeMin };
  });
  const [tagIn, setTagIn] = useState('');
  const up = (p) => setF((o) => ({ ...o, ...p }));
  const upEnv = (p) => setF((o) => ({ ...o, env: { ...o.env, ...p } }));
  const t = buildTimes(f.date, f.bed, f.wake);
  const night = f.type === 'night';
  const err = t.dur < 10 ? 'Sleep must be at least 10 minutes long.'
    : t.dur > (night ? 1200 : 360) ? (night ? 'Sleep cannot be longer than 20 hours.' : 'Naps over 6 hours should be logged as night sleep.') : '';
  const setType = (v) => {
    if (ex) { up({ type: v }); return; }
    if (v === 'nap') up({ type: v, date: dkey(Date.now()), bed: 840, wake: 870 });
    else up({ type: v, date: nightDate(s.bedMin), bed: s.bedMin, wake: s.wakeMin });
  };
  const toggleTag = (x) => up({ tags: f.tags.includes(x) ? f.tags.filter((y) => y !== x) : [...f.tags, x] });
  const addTag = () => {
    const v = tagIn.trim().slice(0, 20);
    if (v && !f.tags.includes(v)) up({ tags: [...f.tags, v] });
    if (v && !s.tags.includes(v)) set({ tags: [...s.tags, v] });
    setTagIn('');
  };
  const save = () => {
    if (err) return;
    const data = {
      type: f.type, bed: t.bed, wake: t.wake, dur: t.dur, quality: f.quality, mood: f.mood, energy: f.energy,
      latency: night ? f.latency : null, interruptions: night ? f.interruptions : 0, factors: f.factors, tags: f.tags,
      notes: f.notes.trim(), dream: f.dream.trim(), env: f.env
    };
    if (ex) update(ex.id, data); else add(data);
    push({ text: ex ? 'Sleep updated' : night ? 'Sleep logged' : 'Nap logged' });
    nav(ex ? '/history' : '/');
  };
  const allTags = [...s.tags, ...f.tags.filter((x) => !s.tags.includes(x))];
  return (
    <>
      <header className="ph">
        <h1>{ex ? 'Edit sleep' : 'Log sleep'}</h1>
        <p className="muted small">Duration is calculated for you, including overnight sleep.</p>
      </header>
      <section className="card stack">
        <Tabs label="Sleep type" value={f.type} onChange={setType} options={[{ value: 'night', label: 'Night sleep' }, { value: 'nap', label: 'Nap' }]} />
        <div className="fld"><span className="lbl">{night ? 'Went to bed on' : 'Nap date'}</span>
          <DatePicker value={f.date} onChange={(v) => up({ date: v })} dateFmt={s.dateFmt} weekStart={s.weekStart} label="Bed date" /></div>
        <div className="grid2">
          <div className="fld"><span className="lbl">Bedtime</span><TimePicker value={f.bed} onChange={(v) => up({ bed: v })} h24={s.h24} label="Bedtime" /></div>
          <div className="fld"><span className="lbl">Wake time</span><TimePicker value={f.wake} onChange={(v) => up({ wake: v })} h24={s.h24} label="Wake time" /></div>
        </div>
        <div className="dur">
          {err ? <div className="err"><AlertTriangle size={18} />{err}</div> : (
            <><span className="muted small">Total sleep</span><b className="big">{fmtDur(t.dur)}</b>
              <span className="muted small">Wake on {fmtDate(t.wake, s.dateFmt)}</span></>
          )}
        </div>
      </section>
      <section className="card stack">
        <div className="fld"><span className="lbl">Sleep quality</span><Rating label="Sleep quality" icon={Star} value={f.quality} onChange={(v) => up({ quality: v })} /></div>
        <div className="fld"><span className="lbl">Mood on waking</span><Rating label="Mood on waking" icon={Smile} value={f.mood} onChange={(v) => up({ mood: v })} /></div>
        <div className="fld"><span className="lbl">Wake up energy</span><Rating label="Wake up energy" icon={Zap} value={f.energy} onChange={(v) => up({ energy: v })} /></div>
      </section>
      {night && (fl.latency || fl.interruptions) && (
        <section className="card stack">
          {fl.latency && (
            <div className="fld">
              <div className="srow" style={{ padding: 0 }}><span className="lbl">Time to fall asleep</span><b>{f.latency} min</b></div>
              <Slider label="Minutes to fall asleep" value={f.latency} min={0} max={120} step={5} onChange={(v) => up({ latency: v })} format={(v) => v + ' minutes'} />
            </div>
          )}
          {fl.interruptions && (
            <div className="srow" style={{ padding: 0 }}><span className="lbl">Times you woke up</span>
              <Stepper label="Interruptions" value={f.interruptions} onChange={(v) => up({ interruptions: v })} /></div>
          )}
        </section>
      )}
      {fl.env && night && (
        <section className="card stack">
          <div className="fld"><span className="lbl">Noise</span>
            <div className="chips">{NOISE.map((o) => <Chip key={o[0]} on={f.env.noise === o[0]} onClick={() => upEnv({ noise: o[0] })}>{o[1]}</Chip>)}</div></div>
          <div className="fld"><span className="lbl">Light</span>
            <div className="chips">{LIGHT.map((o) => <Chip key={o[0]} on={f.env.light === o[0]} onClick={() => upEnv({ light: o[0] })}>{o[1]}</Chip>)}</div></div>
          <div className="fld">
            <div className="srow" style={{ padding: 0 }}><span className="lbl">Room temperature</span><b>{tempLabel(f.env.temp, s.tempUnit)}</b></div>
            <Slider label="Room temperature" value={f.env.temp} min={12} max={32} step={0.5} onChange={(v) => upEnv({ temp: v })} format={(v) => tempLabel(v, s.tempUnit)} />
          </div>
        </section>
      )}
      {(fl.factors || fl.tags) && (
        <section className="card stack">
          {fl.factors && (
            <div className="fld"><span className="lbl">Factors today</span>
              <div className="chips">{FACTORS.map((x) => (
                <Chip key={x.k} icon={x.i} on={!!f.factors[x.k]} onClick={() => up({ factors: { ...f.factors, [x.k]: !f.factors[x.k] } })}>{x.l}</Chip>
              ))}</div></div>
          )}
          {fl.tags && (
            <div className="fld"><span className="lbl">Tags</span>
              <div className="chips">{allTags.map((x) => <Chip key={x} on={f.tags.includes(x)} onClick={() => toggleTag(x)}>{x}</Chip>)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="field" value={tagIn} maxLength={20} placeholder="Add a tag" aria-label="New tag"
                  onChange={(e) => setTagIn(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addTag(); }} />
                <Btn variant="soft" icon={Plus} aria-label="Add tag" onClick={addTag} />
              </div></div>
          )}
        </section>
      )}
      {(fl.dream || fl.notes) && (
        <section className="card stack">
          {fl.dream && (
            <div className="fld"><label className="lbl" htmlFor="dream">Dream journal</label>
              <textarea id="dream" className="field" maxLength={1000} placeholder="What did you dream about?" value={f.dream} onChange={(e) => up({ dream: e.target.value })} /></div>
          )}
          {fl.notes && (
            <div className="fld"><label className="lbl" htmlFor="notes">Notes</label>
              <textarea id="notes" className="field" maxLength={400} placeholder="Anything worth remembering about this sleep" value={f.notes} onChange={(e) => up({ notes: e.target.value })} /></div>
          )}
        </section>
      )}
      <Btn icon={Check} className="btn-block" disabled={!!err} onClick={save}>{ex ? 'Save changes' : 'Save sleep'}</Btn>
    </>
  );
}

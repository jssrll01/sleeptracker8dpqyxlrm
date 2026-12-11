import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Download, Upload, FileJson, FileSpreadsheet, Trash2, ArrowUp, ArrowDown, X, Plus, Bell, LifeBuoy, FileText, AlertTriangle, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData, clean } from '../context/DataContext';
import { useExtras } from '../context/ExtrasContext';
import { useToast } from '../context/ToastContext';
import { useInstall } from '../hooks/useInstall';
import { ACCENTS } from '../data/constants';
import { AVATARS, WIDGETS, HOME_STATS, VERSION } from '../data/content';
import { storage } from '../utils/storage';
import { download, toJSON, toCSV, parseBackup, sampleData } from '../utils/io';
import { dkey } from '../utils/time';
import { Btn, Chip, Slider, Tabs, Toggle } from '../components/ui/Controls';
import { Confirm, Select, TimePicker } from '../components/ui/Overlay';
import { StateView } from '../components/ui/Feedback';

const Row = ({ title, sub, children }) => (
  <div className="srow"><div className="srow-t"><span>{title}</span>{sub && <span className="muted small">{sub}</span>}</div>{children}</div>
);
const FIELDS = [['latency', 'Time to fall asleep'], ['interruptions', 'Times woken'], ['factors', 'Lifestyle factors'], ['env', 'Sleep environment'], ['dream', 'Dream journal'], ['tags', 'Tags'], ['notes', 'Notes']];

export default function Settings() {
  const { s, set, reset, replace } = useSettings();
  const { sessions, replaceAll } = useData();
  const ex = useExtras();
  const { push } = useToast();
  const nav = useNavigate();
  const { canInstall, installed, install } = useInstall();
  const fileRef = useRef(null);
  const [tagIn, setTagIn] = useState('');
  const [pending, setPending] = useState(null);
  const [impErr, setImpErr] = useState('');
  const [ask, setAsk] = useState('');
  const [perm, setPerm] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const used = storage.usage();
  const pct = Math.min(1, used / (5 * 1024 * 1024));
  const samples = sessions.filter((x) => (x.tags || []).includes('Sample')).length;
  const stamp = dkey(Date.now());

  const exportJson = () => {
    if (download('sleep-tracker-backup-' + stamp + '.json', toJSON(sessions, s, ex.x), 'application/json')) { ex.set({ lastBackup: Date.now() }); push({ text: 'Backup downloaded' }); }
    else push({ text: 'Download failed', tone: 'error' });
  };
  const exportCsv = () => {
    if (download('sleep-tracker-' + stamp + '.csv', toCSV(sessions), 'text/csv')) push({ text: 'CSV downloaded' });
    else push({ text: 'Download failed', tone: 'error' });
  };
  const onFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setImpErr('This file is too large to be a Sleep Tracker backup.'); return; }
    const r = new FileReader();
    r.onload = () => {
      const res = parseBackup(String(r.result || ''));
      if (res.error) { setImpErr(res.error); return; }
      const valid = res.sessions.map(clean).filter(Boolean).length;
      if (!valid) { setImpErr('The file has no valid sleep records.'); return; }
      setImpErr(''); setPending({ ...res, valid }); setAsk('import');
    };
    r.onerror = () => setImpErr('The file could not be read.');
    r.readAsText(file);
  };
  const doImport = () => {
    if (!pending) return;
    replaceAll(pending.sessions);
    if (pending.settings) replace({ ...pending.settings, onboarded: true });
    if (pending.extras) ex.replace(pending.extras);
    push({ text: pending.valid + ' records imported' });
    setPending(null);
  };
  const doReset = () => { storage.clearAll(); replaceAll([]); ex.replace({}); reset(); push({ text: 'All data was deleted', tone: 'info' }); };
  const askNotify = async () => {
    if (!('Notification' in window)) { push({ text: 'Notifications are not supported in this browser', tone: 'error' }); return; }
    try {
      const r = await Notification.requestPermission();
      setPerm(r);
      push({ text: r === 'granted' ? 'Notifications allowed' : 'Notifications were not allowed', tone: r === 'granted' ? 'success' : 'info' });
    } catch (e) { push({ text: 'Could not ask for permission', tone: 'error' }); }
  };
  const move = (i, d) => {
    const a = [...s.widgets], j = i + d;
    if (j < 0 || j >= a.length) return;
    const t = a[i]; a[i] = a[j]; a[j] = t;
    set({ widgets: a });
  };
  const toggleStat = (k) => {
    const on = s.homeStats.includes(k);
    if (on && s.homeStats.length <= 1) return;
    set({ homeStats: on ? s.homeStats.filter((v) => v !== k) : [...s.homeStats, k] });
  };
  const addTag = () => { const v = tagIn.trim().slice(0, 20); if (v && !s.tags.includes(v)) set({ tags: [...s.tags, v] }); setTagIn(''); };

  return (
    <>
      <header className="ph"><h1>Settings</h1><p className="muted small">Changes apply instantly and stay on this device.</p></header>

      <section className="card stack">
        <h2>Profile</h2>
        <div className="fld"><label className="lbl" htmlFor="nm">Name</label>
          <input id="nm" className="field" maxLength={24} value={s.name} placeholder="Your name" onChange={(e) => set({ name: e.target.value })} /></div>
        <div className="fld"><span className="lbl">Avatar</span>
          <div className="swatches">{AVATARS.map((a) => {
            const I = a.i;
            return <button key={a.k} type="button" className={'avatar' + (s.avatar === a.k ? ' on' : '')} aria-label={a.l} aria-pressed={s.avatar === a.k} onClick={() => set({ avatar: a.k })}><I size={20} /></button>;
          })}</div></div>
        <div className="fld"><span className="lbl">Greeting</span>
          <Select label="Greeting style" value={s.greet} onChange={(v) => set({ greet: v })}
            options={[{ value: 'time', label: 'Good morning, by time of day' }, { value: 'simple', label: 'Hello' }, { value: 'none', label: 'No greeting' }]} /></div>
      </section>

      <section className="card stack">
        <h2>Appearance</h2>
        <div className="fld"><span className="lbl">Theme</span>
          <Tabs label="Theme" value={s.theme} onChange={(v) => set({ theme: v })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]} /></div>
        <div className="fld"><span className="lbl">Accent color</span>
          <div className="swatches">{ACCENTS.map((a) => (
            <button key={a.v} type="button" className={'sw' + (s.accent === a.v ? ' on' : '')} style={{ background: a.c }} aria-label={a.n} aria-pressed={s.accent === a.v} onClick={() => set({ accent: a.v })}>
              {s.accent === a.v && <Check size={18} />}
            </button>
          ))}</div></div>
        <div className="fld"><span className="lbl">Text size</span>
          <Tabs label="Text size" value={s.fontSize} onChange={(v) => set({ fontSize: v })} options={[{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large' }]} /></div>
        <div className="fld"><span className="lbl">Density</span>
          <Tabs label="Density" value={s.density} onChange={(v) => set({ density: v })} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} /></div>
        <div className="fld"><span className="lbl">Corner style</span>
          <Tabs label="Corner style" value={s.radius} onChange={(v) => set({ radius: v })} options={[{ value: 'sharp', label: 'Sharp' }, { value: 'soft', label: 'Soft' }, { value: 'round', label: 'Round' }]} /></div>
        <div className="fld"><span className="lbl">Chart style</span>
          <Tabs label="Chart style" value={s.chartStyle} onChange={(v) => set({ chartStyle: v })} options={[{ value: 'bars', label: 'Bars' }, { value: 'line', label: 'Line' }]} /></div>
        <Row title="Reduce motion" sub="Minimize animations"><Toggle label="Reduce motion" checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} /></Row>
      </section>

      <section className="card stack">
        <h2>Home screen</h2>
        <p className="muted small">Reorder widgets and choose which ones show.</p>
        <div>{s.widgets.map((k, i) => {
          const w = WIDGETS.find((v) => v.k === k);
          if (!w) return null;
          return (
            <div className="wrow" key={k}>
              <span className="grow">{w.l}</span>
              <button type="button" className="icon-btn" aria-label={'Move ' + w.l + ' up'} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
              <button type="button" className="icon-btn" aria-label={'Move ' + w.l + ' down'} disabled={i === s.widgets.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
              <Toggle label={'Show ' + w.l} checked={!s.hidden.includes(k)} onChange={(v) => set({ hidden: v ? s.hidden.filter((h) => h !== k) : [...s.hidden, k] })} />
            </div>
          );
        })}</div>
        <div className="fld"><span className="lbl">Stats on Home</span>
          <div className="chips">{HOME_STATS.map((h) => <Chip key={h.k} on={s.homeStats.includes(h.k)} onClick={() => toggleStat(h.k)}>{h.l}</Chip>)}</div></div>
      </section>

      <section className="card stack">
        <h2>Sleep goals</h2>
        <div className="fld">
          <div className="srow" style={{ padding: 0 }}><span className="lbl">Sleep goal</span><b>{s.goalHours} hours</b></div>
          <Slider label="Sleep goal in hours" value={s.goalHours} min={5} max={11} step={0.5} onChange={(v) => set({ goalHours: v })} format={(v) => v + ' hours'} />
        </div>
        <div className="grid2">
          <div className="fld"><span className="lbl">Bedtime goal</span><TimePicker label="Bedtime goal" value={s.bedMin} onChange={(v) => set({ bedMin: v })} h24={s.h24} /></div>
          <div className="fld"><span className="lbl">Wake goal</span><TimePicker label="Wake goal" value={s.wakeMin} onChange={(v) => set({ wakeMin: v })} h24={s.h24} /></div>
        </div>
      </section>

      <section className="card stack">
        <h2>Log fields</h2>
        <p className="muted small">Hide sections you do not use on the log screen.</p>
        <div>{FIELDS.map((f) => (
          <Row key={f[0]} title={f[1]}><Toggle label={f[1]} checked={!!s.fields[f[0]]} onChange={(v) => set({ fields: { ...s.fields, [f[0]]: v } })} /></Row>
        ))}</div>
      </section>

      <section className="card stack">
        <h2>Tags</h2>
        <div className="chips">{s.tags.map((t) => (
          <button key={t} type="button" className="chip" aria-label={'Remove tag ' + t} onClick={() => set({ tags: s.tags.filter((v) => v !== t) })}>{t}<X size={14} /></button>
        ))}</div>
        {!s.tags.length && <p className="muted small">No tags yet.</p>}
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="field" value={tagIn} maxLength={20} placeholder="New tag" aria-label="New tag" onChange={(e) => setTagIn(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addTag(); }} />
          <Btn variant="soft" icon={Plus} aria-label="Add tag" onClick={addTag} />
        </div>
      </section>

      <section className="card stack">
        <h2>Reminders</h2>
        <Row title="Bedtime reminder" sub="Shows while the app is open"><Toggle label="Bedtime reminder" checked={s.remind} onChange={(v) => set({ remind: v })} /></Row>
        {s.remind && (
          <div className="fld"><span className="lbl">Remind me</span>
            <Select label="Reminder lead time" value={s.remindLead} onChange={(v) => set({ remindLead: v })}
              options={[15, 30, 45, 60].map((m) => ({ value: m, label: m + ' minutes before bedtime' }))} /></div>
        )}
        {s.remind && perm !== 'granted' && perm !== 'unsupported' && <Btn variant="soft" icon={Bell} onClick={askNotify}>Allow notifications</Btn>}
        <div className="fld"><span className="lbl">Backup reminder</span>
          <Select label="Backup reminder" value={s.backupDays} onChange={(v) => set({ backupDays: v })}
            options={[{ value: 0, label: 'Off' }, { value: 3, label: 'Every 3 days' }, { value: 7, label: 'Every week' }, { value: 14, label: 'Every 2 weeks' }, { value: 30, label: 'Every month' }]} /></div>
      </section>

      <section className="card stack">
        <h2>Preferences</h2>
        <Row title="24 hour time"><Toggle label="24 hour time" checked={s.h24} onChange={(v) => set({ h24: v })} /></Row>
        <Row title="Haptic feedback" sub="Vibration where supported"><Toggle label="Haptic feedback" checked={s.haptics} onChange={(v) => set({ haptics: v })} /></Row>
        <Row title="Interface sounds" sub="Soft clicks and breathing cues"><Toggle label="Interface sounds" checked={s.sound} onChange={(v) => set({ sound: v })} /></Row>
        <div className="fld"><span className="lbl">Date format</span>
          <Select label="Date format" value={s.dateFmt} onChange={(v) => set({ dateFmt: v })} options={[{ value: 'short', label: 'Fri, Dec 11' }, { value: 'numeric', label: 'Numeric' }, { value: 'iso', label: 'Year-month-day' }]} /></div>
        <div className="fld"><span className="lbl">Week starts on</span>
          <Select label="Week start" value={s.weekStart} onChange={(v) => set({ weekStart: v })} options={[{ value: 0, label: 'Sunday' }, { value: 1, label: 'Monday' }, { value: 6, label: 'Saturday' }]} /></div>
        <div className="fld"><span className="lbl">Temperature unit</span>
          <Tabs label="Temperature unit" value={s.tempUnit} onChange={(v) => set({ tempUnit: v })} options={[{ value: 'c', label: 'Celsius' }, { value: 'f', label: 'Fahrenheit' }]} /></div>
        <div className="fld"><span className="lbl">Toast position</span>
          <Select label="Toast position" value={s.toastPos} onChange={(v) => set({ toastPos: v })} options={[{ value: 'bottom', label: 'Bottom' }, { value: 'top', label: 'Top' }]} /></div>
      </section>

      <section className="card stack">
        <h2>Data and privacy</h2>
        <p className="muted small">{ex.x.lastBackup ? 'Last backup ' + new Date(ex.x.lastBackup).toLocaleDateString() : 'No backup yet'}. Records never leave this device unless you export them.</p>
        <div className="grid2">
          <Btn variant="soft" icon={FileJson} disabled={!sessions.length} onClick={exportJson}>Export JSON</Btn>
          <Btn variant="soft" icon={FileSpreadsheet} disabled={!sessions.length} onClick={exportCsv}>Export CSV</Btn>
        </div>
        <Btn variant="ghost" icon={Upload} onClick={() => fileRef.current && fileRef.current.click()}>Import backup</Btn>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
        {impErr && <StateView icon={AlertTriangle} tone="error" title="Import failed" text={impErr} action="Try another file" onAction={() => { setImpErr(''); if (fileRef.current) fileRef.current.click(); }} />}
        {samples ? <Btn variant="ghost" icon={Trash2} onClick={() => { replaceAll(sessions.filter((x) => !(x.tags || []).includes('Sample'))); push({ text: 'Sample data removed', tone: 'info' }); }}>Remove sample data</Btn>
          : <Btn variant="ghost" icon={Sparkles} onClick={() => setAsk('sample')}>Load sample data</Btn>}
        <div className="stack" style={{ gap: 6 }}>
          <div className="srow" style={{ padding: 0 }}><span className="small muted">Storage used</span><span className="small">{(used / 1024).toFixed(1)} KB of about 5 MB</span></div>
          <div className="prog"><i style={{ transform: 'scaleX(' + Math.max(0.01, pct) + ')' }} /></div>
          <p className="small muted">{sessions.length} sleep records stored only in this browser.</p>
        </div>
        <Btn variant="danger" icon={Trash2} onClick={() => setAsk('reset')}>Delete all data</Btn>
      </section>

      <section className="card stack">
        <h2>App</h2>
        {installed ? <p className="muted small">Sleep Tracker is installed on this device.</p>
          : canInstall ? <Btn icon={Download} onClick={install}>Install app</Btn>
            : <p className="muted small">To install, open your browser menu and choose Add to Home screen.</p>}
        <div className="grid2">
          <Btn variant="ghost" icon={FileText} onClick={() => nav('/report')}>Report</Btn>
          <Btn variant="ghost" icon={LifeBuoy} onClick={() => nav('/help')}>Help</Btn>
        </div>
        <p className="muted small">Sleep Tracker version {VERSION}</p>
      </section>

      <Confirm open={ask === 'sample'} title="Load sample data?" confirmLabel="Load sample"
        text="This adds 28 example nights and a few naps tagged Sample, so you can explore the app. Remove them anytime from this page."
        onConfirm={() => { replaceAll([...sessions, ...sampleData()]); push({ text: 'Sample data loaded' }); }} onClose={() => setAsk('')} />
      <Confirm open={ask === 'reset'} danger title="Delete all data?" confirmLabel="Delete everything"
        text="This permanently removes every record, setting and achievement from this device. Export a backup first if you might need it."
        onConfirm={doReset} onClose={() => setAsk('')} />
      <Confirm open={ask === 'import'} title="Import backup?" confirmLabel="Replace and import"
        text={pending ? 'This replaces your current ' + sessions.length + ' records with ' + pending.valid + ' records from the file.' : ''}
        onConfirm={doImport} onClose={() => { setAsk(''); setPending(null); }} />
    </>
  );
}

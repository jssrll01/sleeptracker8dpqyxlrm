import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Moon, Plus, Flame, Clock, Hourglass, Activity, Search, Sun, Wind, ListChecks, Volume2, Trophy, FileText, LifeBuoy, Download, Check, Lightbulb, Gauge, Award, Database } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useExtras } from '../context/ExtrasContext';
import { useToast } from '../context/ToastContext';
import { useGoal } from '../hooks/useStats';
import { useCountUp } from '../hooks/useCountUp';
import { useInstall } from '../hooks/useInstall';
import { analyze, score, status } from '../utils/sleep';
import { compare, dailySeries, dayStart, periodStats, shift, streaks } from '../utils/stats';
import { dkey, fmtDate, fmtDur, fmtMin, fmtTs } from '../utils/time';
import { download, toJSON } from '../utils/io';
import { AVATARS, CHALLENGES, TIPS } from '../data/content';
import { Badge, Btn } from '../components/ui/Controls';
import { Ring, StateView } from '../components/ui/Feedback';
import { BarChart, LineChart } from '../components/Charts';
import SleepTimer from '../components/SleepTimer';
import Countdown from '../components/Countdown';
import Typing from '../components/Typing';

const ACTIONS = [
  { to: '/log', l: 'Log sleep', i: Plus }, { to: '/log?type=nap', l: 'Log nap', i: Sun },
  { to: '/tools?t=breathe', l: 'Breathe', i: Wind }, { to: '/tools?t=wind', l: 'Wind-down', i: ListChecks },
  { to: '/tools?t=sounds', l: 'Sounds', i: Volume2 }, { to: '/goals', l: 'Goals', i: Trophy },
  { to: '/report', l: 'Report', i: FileText }, { to: '/help', l: 'Help', i: LifeBuoy }
];

function CountStat({ icon: I, label, value, fmt, sub, raw }) {
  const v = useCountUp(Number.isFinite(value) ? value : 0);
  return (
    <div className="card stat">
      <I size={20} className="stat-ic" /><span className="muted small">{label}</span>
      <b>{raw != null ? raw : fmt(v)}</b>{sub && <span className="muted small">{sub}</span>}
    </div>
  );
}

export default function Home() {
  const { s } = useSettings();
  const { sessions } = useData();
  const { x, set } = useExtras();
  const { push } = useToast();
  const goal = useGoal();
  const nav = useNavigate();
  const { canInstall, installed, install } = useInstall();
  const a = useMemo(() => analyze(sessions, goal), [sessions, goal]);
  const wk = useMemo(() => compare(sessions, goal, 7).cur, [sessions, goal]);
  const all = useMemo(() => periodStats(sessions, goal, 0, Infinity), [sessions, goal]);
  const st = useMemo(() => streaks(sessions, x.freezes), [sessions, x.freezes]);
  const series = useMemo(() => dailySeries(sessions, goal, shift(dayStart(Date.now()), -6), 7), [sessions, goal]);
  const sc = a.last ? score(a.last, goal) : null;
  const stt = sc ? status(sc.total) : null;
  const cs = useCountUp(sc ? sc.total : 0);
  const gm = s.goalHours * 60;
  const today = dkey(Date.now());
  const dayNo = Math.floor(dayStart(Date.now()) / 86400000);
  const ch = CHALLENGES[dayNo % CHALLENGES.length];
  const chDone = !!x.challenges[today];
  const tip = TIPS[dayNo % TIPS.length];
  const AV = (AVATARS.find((v) => v.k === s.avatar) || AVATARS[0]).i;
  const hr = new Date().getHours();
  const greet = s.greet === 'none' ? 'Your sleep' : (s.greet === 'simple' ? 'Hello' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (s.name ? ', ' + s.name : '');
  const backupDue = sessions.length >= 3 && s.backupDays > 0 && Date.now() - Math.max(x.lastBackup || 0, x.backupSnooze || 0) > s.backupDays * 86400000;
  const backup = () => {
    if (download('sleep-tracker-backup-' + today + '.json', toJSON(sessions, s, x), 'application/json')) { set({ lastBackup: Date.now() }); push({ text: 'Backup downloaded' }); }
    else push({ text: 'Download failed. Try again from Settings.', tone: 'error' });
  };
  const nights = (v) => Math.round(v) + (Math.round(v) === 1 ? ' night' : ' nights');
  const outOf = (v) => Math.round(v) + ' / 100';
  const STATS = {
    avg: { icon: Clock, label: 'Average sleep', value: wk.avgDur, fmt: fmtDur, sub: 'Last 7 days' },
    debt: { icon: Hourglass, label: 'Sleep debt', value: wk.debt, fmt: fmtDur, sub: 'Last 7 days' },
    streak: { icon: Flame, label: 'Streak', value: st.cur, fmt: nights, sub: 'In a row' },
    cons: { icon: Activity, label: 'Consistency', value: a.cons ? a.cons.score : 0, raw: a.cons ? null : 'Not yet', fmt: outOf, sub: a.cons ? a.cons.label : 'Log 3 nights' },
    bed: { icon: Moon, label: 'Average bedtime', raw: wk.avgBed == null ? 'Not yet' : fmtMin(wk.avgBed, s.h24), sub: 'Last 7 days' },
    stab: { icon: Gauge, label: 'Stability index', value: all.stability || 0, raw: all.stability == null ? 'Not yet' : null, fmt: outOf, sub: 'All time' },
    longest: { icon: Award, label: 'Longest streak', value: st.longest, fmt: nights, sub: 'All time' },
    score: { icon: Trophy, label: 'Average score', value: wk.avgScore || 0, raw: wk.avgScore == null ? 'Not yet' : null, fmt: outOf, sub: 'Last 7 days' }
  };
  const CI = ch.i;
  const W = {
    score: !a.last ? (
      <div className="card"><StateView icon={Moon} title="No sleep logged yet" text="Log your first night to see your score, trends and personal insights."
        action="Log your first sleep" onAction={() => nav('/log')} /></div>
    ) : (
      <section className="card">
        <div className="hero">
          <Ring value={sc.total}><span className="big">{Math.round(cs)}</span><span className="muted small">of 100</span></Ring>
          <div className="grow stack" style={{ gap: 8 }}>
            <Badge tone={stt.tone}>{stt.label}</Badge>
            <h2>{fmtDur(a.last.dur)}</h2>
            <p className="muted small">{fmtTs(a.last.bed, s.h24)} to {fmtTs(a.last.wake, s.h24)}</p>
          </div>
        </div>
        <p className="muted small" style={{ marginTop: 16 }}>{stt.text}</p>
        <div className="stack" style={{ gap: 6, marginTop: 16 }}>
          <div className="srow" style={{ padding: 0 }}><span className="small muted">Goal progress</span><span className="small">{fmtDur(a.last.dur)} of {fmtDur(gm)}</span></div>
          <div className="prog"><i style={{ transform: 'scaleX(' + Math.min(1, a.last.dur / gm) + ')' }} /></div>
        </div>
      </section>
    ),
    timer: <SleepTimer />,
    countdown: <Countdown p={wk} />,
    stats: sessions.length ? <div className="grid2">{s.homeStats.filter((k) => STATS[k]).map((k) => <CountStat key={k} {...STATS[k]} />)}</div> : null,
    week: sessions.length ? (
      <section className="card">
        <h2>This week</h2>
        {s.chartStyle === 'line' ? <LineChart data={series} goalMin={gm} /> : <BarChart data={series} goalMin={gm} />}
        <p className="muted small" style={{ marginTop: 12 }}>The dashed line marks your {s.goalHours} hour goal.</p>
      </section>
    ) : null,
    challenge: (
      <section className="card stack">
        <div className="srow" style={{ padding: 0 }}><h2>Daily challenge</h2><Badge tone={chDone ? 'good' : 'accent'}>{chDone ? 'Done' : 'Today'}</Badge></div>
        <div className="row"><span className="rowi-ic"><CI size={20} /></span><p className="grow">{ch.t}</p></div>
        <Btn variant={chDone ? 'ghost' : 'soft'} icon={Check} onClick={() => {
          const c = { ...x.challenges };
          if (chDone) delete c[today]; else c[today] = ch.t;
          set({ challenges: c });
          if (!chDone) push({ text: 'Challenge complete' });
        }}>{chDone ? 'Mark as not done' : 'Mark as done'}</Btn>
      </section>
    ),
    actions: (
      <section className="card">
        <h2>Quick actions</h2>
        <div className="actions">{ACTIONS.map((q) => { const I = q.i; return <Link key={q.to} to={q.to} className="act"><span><I size={22} /></span><span>{q.l}</span></Link>; })}</div>
      </section>
    ),
    tip: (
      <section className="card">
        <div className="srow" style={{ padding: 0, marginBottom: 8 }}><h2>Tip of the day</h2><Lightbulb size={20} className="stat-ic" /></div>
        <b>{tip.t}</b>
        <p className="muted small" style={{ marginTop: 4 }}><Typing text={tip.d} /></p>
      </section>
    ),
    install: !installed && canInstall ? (
      <section className="banner">
        <span className="rowi-ic"><Download size={20} /></span>
        <div className="grow"><b>Install Sleep Tracker</b><p className="muted small">Open it from your home screen and use it offline.</p></div>
        <Btn onClick={install}>Install</Btn>
      </section>
    ) : null
  };
  const order = s.widgets.filter((k) => !s.hidden.includes(k) && W[k]);
  return (
    <>
      <header className="hdr rise">
        <div className="row">
          <span className="avatar"><AV size={22} /></span>
          <div className="ph"><p className="muted small">{fmtDate(Date.now(), s.dateFmt)}</p><h1>{greet}</h1></div>
        </div>
        <button type="button" className="icon-btn" aria-label="Search" onClick={() => nav('/search')}><Search size={20} /></button>
      </header>
      {backupDue && (
        <section className="banner rise">
          <span className="rowi-ic"><Database size={20} /></span>
          <div className="grow"><b>Time for a backup</b><p className="muted small">Your data lives only on this device. Save a copy.</p></div>
          <div className="stack" style={{ gap: 6 }}>
            <Btn onClick={backup}>Back up</Btn>
            <button type="button" className="small muted" onClick={() => set({ backupSnooze: Date.now() })}>Later</button>
          </div>
        </section>
      )}
      {order.map((k, i) => <div key={k} className="rise" style={{ '--i': i + 1 }}>{W[k]}</div>)}
      <Btn icon={Plus} className="btn-block" onClick={() => nav('/log')}>Log sleep</Btn>
    </>
  );
}

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Clock, Hourglass, Activity, Moon, Trophy, Sunrise, Gauge, Flame, Lightbulb, Compass, Plane } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useExtras } from '../context/ExtrasContext';
import { useGoal } from '../hooks/useStats';
import { FORMULA, status } from '../utils/sleep';
import { chronotype, compare, correlations, dailySeries, dayStart, heatmap, nightsOf, periodStats, shift, slope, socialJetLag, streaks, tips, weeklySeries } from '../utils/stats';
import { fmtDate, fmtDur, fmtMin } from '../utils/time';
import { Badge, Tabs } from '../components/ui/Controls';
import { Ring, StateView } from '../components/ui/Feedback';
import { BarChart, Heatmap, LineChart } from '../components/Charts';
import Delta from '../components/Delta';

const HTEXT = {
  healthy: 'Across this period your sleep met your goals with good quality and timing.',
  stable: 'Your sleep is steady overall. Small changes could lift it further.',
  needs: 'Several nights fell short of your goals. The tips below show where to start.',
  poor: 'Your sleep has been well below your goals. Focus on one change at a time.'
};

function Stat({ icon: I, label, value, sub, i }) {
  return (
    <div className="card stat rise" style={{ '--i': i }}>
      <I size={20} className="stat-ic" /><span className="muted small">{label}</span><b>{value}</b>{sub && <span className="muted small">{sub}</span>}
    </div>
  );
}

export default function Insights() {
  const { s } = useSettings();
  const { sessions } = useData();
  const { x } = useExtras();
  const goal = useGoal();
  const nav = useNavigate();
  const [range, setRange] = useState('week');
  const [style, setStyle] = useState(s.chartStyle);
  const all = useMemo(() => nightsOf(sessions).sort((a, b) => b.wake - a.wake), [sessions]);
  const days = range === 'week' ? 7 : range === 'month' ? 30 : 0;
  const { cur, prev } = useMemo(() => (days ? compare(sessions, goal, days) : { cur: periodStats(sessions, goal, 0, Infinity), prev: null }), [sessions, goal, days]);
  const series = useMemo(() => (days ? dailySeries(sessions, goal, shift(dayStart(Date.now()), -(days - 1)), days) : weeklySeries(sessions, goal, 12)), [sessions, goal, days]);
  const cells = useMemo(() => heatmap(sessions, goal, 12, s.weekStart), [sessions, goal, s.weekStart]);
  const st = useMemo(() => streaks(sessions, x.freezes), [sessions, x.freezes]);
  const chrono = useMemo(() => chronotype(all), [all]);
  const sjl = useMemo(() => socialJetLag(all.slice(0, 60)), [all]);
  const cors = useMemo(() => correlations(all.slice(0, 90), goal), [all, goal]);
  const tl = useMemo(() => tips(cur, goal, s.h24), [cur, goal, s.h24]);
  const pv = prev && prev.n ? prev : null;
  const gm = s.goalHours * 60;
  const head = (
    <header className="ph"><h1>Insights</h1><p className="muted small">Patterns, trends and what affects your sleep.</p></header>
  );
  if (all.length < 3) {
    return (
      <>
        {head}
        <div className="card"><StateView icon={BarChart3} title="Insights unlock after 3 nights"
          text={'You have logged ' + all.length + ' so far. Keep going and your patterns will appear here.'}
          action="Log sleep" onAction={() => nav('/log')} /></div>
      </>
    );
  }
  const tabs = <Tabs label="Time range" value={range} onChange={setRange} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'all', label: 'All time' }]} />;
  if (!cur.n) {
    return (
      <>
        {head}{tabs}
        <div className="card"><StateView icon={Moon} title="No nights in this range" text="Nothing was logged in this period yet."
          action="Show all time" onAction={() => setRange('all')} /></div>
      </>
    );
  }
  const stt = status(cur.avgScore);
  const tr = slope(series);
  const tm = tr ? Math.round(tr.m * (days ? 7 : 1)) : 0;
  const trend = !tr ? 'Not enough data for a trend yet.' : Math.abs(tm) < 5 ? 'Your sleep duration is holding steady.'
    : 'Your sleep is trending ' + (tm > 0 ? 'up' : 'down') + ' by about ' + fmtDur(Math.abs(tm)) + ' per week.';
  const worstF = cors.find((c) => c.diff <= -5);
  return (
    <>
      {head}{tabs}
      <section className="card rise">
        <div className="hero">
          <Ring value={cur.avgScore || 0}><span className="big">{cur.avgScore}</span><span className="muted small">avg score</span></Ring>
          <div className="grow stack" style={{ gap: 8 }}>
            <Badge tone={stt.tone}>{stt.label}</Badge>
            <h2>{fmtDur(cur.avgDur)} average</h2>
            <p className="muted small">{cur.n} nights{cur.naps.length ? ', ' + cur.naps.length + ' naps' : ''}</p>
            {pv && <Delta cur={cur.avgScore} prev={pv.avgScore} fmt={(v) => Math.round(v) + ' points vs previous'} />}
          </div>
        </div>
        <p className="muted small" style={{ marginTop: 16 }}>{HTEXT[stt.key]}</p>
      </section>
      <div className="grid2">
        <Stat i={1} icon={Clock} label="Average sleep" value={fmtDur(cur.avgDur)} sub={pv ? <Delta cur={cur.avgDur} prev={pv.avgDur} fmt={fmtDur} /> : 'Per logged night'} />
        <Stat i={2} icon={Hourglass} label="Sleep debt" value={fmtDur(cur.debt)} sub={pv ? <Delta cur={cur.debt} prev={pv.debt} fmt={fmtDur} higherIsBetter={false} /> : 'Against your goal'} />
        <Stat i={3} icon={Moon} label="Average bedtime" value={fmtMin(cur.avgBed, s.h24)} sub={'Wake ' + fmtMin(cur.avgWake, s.h24)} />
        <Stat i={4} icon={Activity} label="Consistency" value={cur.consistency == null ? 'Not enough data' : cur.consistency + ' / 100'} sub={'Bedtime varies by ' + cur.bedSd + ' min'} />
        <Stat i={5} icon={Gauge} label="Stability index" value={cur.stability == null ? 'Not enough data' : cur.stability + ' / 100'} sub="Timing and duration" />
        <Stat i={6} icon={Flame} label="Current streak" value={st.cur + ' nights'} sub={'Longest ' + st.longest} />
        <Stat i={7} icon={Trophy} label="Best night" value={cur.best.total + ' of 100'} sub={fmtDate(cur.best.s.wake, s.dateFmt)} />
        <Stat i={8} icon={Sunrise} label="Weakest night" value={cur.worst.total + ' of 100'} sub={fmtDate(cur.worst.s.wake, s.dateFmt)} />
      </div>
      <section className="card stack rise" style={{ '--i': 9 }}>
        <h2>{days ? 'Sleep duration' : 'Weekly average sleep'}</h2>
        <Tabs label="Chart style" value={style} onChange={setStyle} options={[{ value: 'bars', label: 'Bars' }, { value: 'line', label: 'Line' }]} />
        <div key={range + style}>{style === 'line' ? <LineChart data={series} goalMin={gm} /> : <BarChart data={series} goalMin={gm} />}</div>
        <p className="muted small">{trend}</p>
      </section>
      <section className="card stack rise" style={{ '--i': 10 }}>
        <h2>Last 12 weeks</h2>
        <Heatmap cells={cells} />
        <p className="muted small">Each square is a day, colored by that night's score. Empty squares have no log.</p>
      </section>
      <section className="card stack rise" style={{ '--i': 11 }}>
        <h2>Patterns</h2>
        <div className="crow"><span className="rowi-ic"><Compass size={20} /></span>
          <div><b>{chrono ? chrono.label : 'Chronotype'}</b><p className="muted small">{chrono ? chrono.text + ' Midpoint ' + fmtMin(chrono.mid, s.h24) + '.' : 'Log 5 nights to estimate your chronotype.'}</p></div></div>
        <div className="crow"><span className="rowi-ic"><Plane size={20} /></span>
          <div><b>Social jet lag</b><p className="muted small">{sjl == null ? 'Log at least 2 weekday and 2 weekend nights to measure this.'
            : fmtDur(sjl) + ' shift between weekday and weekend sleep timing.' + (sjl > 60 ? ' Over an hour can feel like mild jet lag every Monday.' : ' That is a healthy, small shift.')}</p></div></div>
      </section>
      <section className="card stack rise" style={{ '--i': 12 }}>
        <h2>What affects your sleep</h2>
        {cors.length ? cors.map((c) => {
          const I = c.i;
          return (
            <div key={c.k} className="crow"><span className="rowi-ic"><I size={20} /></span>
              <div className="grow"><b>{c.l}</b><p className="muted small">Average score {c.with} with, {c.without} without ({c.n} nights)</p></div>
              <Badge tone={c.diff <= -5 ? 'bad' : c.diff >= 5 ? 'good' : 'neutral'}>{(c.diff > 0 ? '+' : '') + c.diff}</Badge></div>
          );
        }) : <p className="muted small">Mark factors such as caffeine when logging. Once a factor has 2 nights with and 2 without, its effect appears here.</p>}
      </section>
      <section className="card stack rise" style={{ '--i': 13 }}>
        <h2>Personal tips</h2>
        {worstF && <div className="crow"><span className="rowi-ic"><Lightbulb size={20} /></span><div><b>Watch out for {worstF.l.toLowerCase()}</b>
          <p className="muted small">Nights with {worstF.l.toLowerCase()} score about {Math.abs(worstF.diff)} points lower for you.</p></div></div>}
        {tl.map((t) => <div key={t.k} className="crow"><span className="rowi-ic"><Lightbulb size={20} /></span><div><b>{t.title}</b><p className="muted small">{t.text}</p></div></div>)}
      </section>
      <section className="card rise" style={{ '--i': 14 }}>
        <h2>How the score works</h2>
        <div className="stack" style={{ gap: 8 }}>{FORMULA.map((t, i) => <p key={i} className="small muted">{t}</p>)}</div>
        <p className="small muted" style={{ marginTop: 12 }}>Healthy is 85 and above, Stable 70 to 84, Needs Improvement 50 to 69, Poor below 50. Sleep debt counts only days you logged.</p>
      </section>
    </>
  );
}

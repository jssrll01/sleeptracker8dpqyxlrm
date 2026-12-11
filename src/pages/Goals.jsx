import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Award, Snowflake, Check, Share2, FileText, Lock } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useExtras } from '../context/ExtrasContext';
import { useToast } from '../context/ToastContext';
import { useAchievements, useGoal } from '../hooks/useStats';
import { CHALLENGES } from '../data/content';
import { compare, dayStart, freezeInfo, streaks, summaryText } from '../utils/stats';
import { dkey, fmtDur } from '../utils/time';
import { shareText } from '../utils/io';
import { Badge, Btn } from '../components/ui/Controls';
import { Ring } from '../components/ui/Feedback';
import Delta from '../components/Delta';

export default function Goals() {
  const { s } = useSettings();
  const { sessions } = useData();
  const { x, set } = useExtras();
  const { push } = useToast();
  const goal = useGoal();
  const nav = useNavigate();
  const { list } = useAchievements();
  const cmp = useMemo(() => compare(sessions, goal, 7), [sessions, goal]);
  const st = useMemo(() => streaks(sessions, x.freezes), [sessions, x.freezes]);
  const fz = useMemo(() => freezeInfo(sessions, x.freezes), [sessions, x.freezes]);
  const cur = cmp.cur, prev = cmp.prev.n ? cmp.prev : null;
  const gm = s.goalHours * 60;
  const pct = cur.n ? Math.round(Math.min(1, cur.avgDur / gm) * 100) : 0;
  const unlocked = list.filter((a) => a.done).length;
  const today = dkey(Date.now());
  const ch = CHALLENGES[Math.floor(dayStart(Date.now()) / 86400000) % CHALLENGES.length];
  const chDone = !!x.challenges[today];
  const CI = ch.i;
  const share = async () => {
    const r = await shareText('My sleep this week', summaryText(cur, s.h24));
    if (r === 'copied') push({ text: 'Summary copied to clipboard' });
    else if (r === 'failed') push({ text: 'Sharing is not available here', tone: 'error' });
  };
  const opt = (v, f) => (v == null ? 'None' : f(v));
  const R = [
    ['Nights logged', cur.n, prev && prev.n, (v) => String(v), true],
    ['Average sleep', cur.n ? cur.avgDur : null, prev && prev.avgDur, fmtDur, true],
    ['Average score', cur.avgScore, prev && prev.avgScore, (v) => String(Math.round(v)), true],
    ['Sleep debt', cur.n ? cur.debt : null, prev && prev.debt, fmtDur, false],
    ['Consistency', cur.consistency, prev && prev.consistency, (v) => Math.round(v) + ' / 100', true]
  ];
  return (
    <>
      <header className="ph"><h1>Goals</h1><p className="muted small">Progress, streaks, challenges and achievements.</p></header>
      <section className="card rise"><div className="hero">
        <Ring value={pct}><span className="big">{pct}%</span><span className="muted small">of goal</span></Ring>
        <div className="grow stack" style={{ gap: 6 }}>
          <h2>This week</h2>
          <p className="muted small">{cur.n ? 'You averaged ' + fmtDur(cur.avgDur) + ' over ' + cur.n + ' nights against a ' + s.goalHours + ' hour goal.' : 'Log nights this week to track progress.'}</p>
        </div>
      </div></section>
      <section className="card stack rise" style={{ '--i': 1 }}>
        <h2>Streaks</h2>
        <div className="grid2">
          <div className="stat"><Flame size={20} className="stat-ic" /><span className="muted small">Current</span><b>{st.cur} nights</b></div>
          <div className="stat"><Award size={20} className="stat-ic" /><span className="muted small">Longest</span><b>{st.longest} nights</b></div>
        </div>
        <div className="crow"><span className="rowi-ic"><Snowflake size={20} /></span>
          <div className="grow"><b>{fz.avail} streak {fz.avail === 1 ? 'freeze' : 'freezes'} available</b><p className="muted small">Earn one for every 7 nights logged, up to 2 at a time.</p></div></div>
        {fz.can && <Btn variant="soft" icon={Snowflake} onClick={() => { set({ freezes: [...x.freezes, fz.day] }); push({ text: 'Freeze used. Your streak is safe.' }); }}>Cover last night with a freeze</Btn>}
      </section>
      <section className="card stack rise" style={{ '--i': 2 }}>
        <div className="srow" style={{ padding: 0 }}><h2>Daily challenge</h2><Badge tone={chDone ? 'good' : 'accent'}>{chDone ? 'Done' : 'Today'}</Badge></div>
        <div className="row"><span className="rowi-ic"><CI size={20} /></span><p className="grow">{ch.t}</p></div>
        <Btn variant={chDone ? 'ghost' : 'soft'} icon={Check} onClick={() => {
          const c = { ...x.challenges };
          if (chDone) delete c[today]; else c[today] = ch.t;
          set({ challenges: c });
        }}>{chDone ? 'Mark as not done' : 'Mark as done'}</Btn>
        <p className="muted small">{Object.keys(x.challenges).length} challenges completed so far.</p>
      </section>
      <section className="card stack rise" style={{ '--i': 3 }}>
        <h2>Weekly summary</h2>
        <div>{R.map((r) => (
          <div key={r[0]} className="srow"><span className="small">{r[0]}</span>
            <span className="rt"><b className="small">{opt(r[1], r[3])}</b>{r[1] != null && r[2] != null && <Delta cur={r[1]} prev={r[2]} fmt={r[3]} higherIsBetter={r[4]} />}</span></div>
        ))}</div>
        <p className="muted small">Compared with the 7 days before.</p>
        <div className="grid2">
          <Btn variant="soft" icon={Share2} onClick={share}>Share</Btn>
          <Btn variant="ghost" icon={FileText} onClick={() => nav('/report')}>Full report</Btn>
        </div>
      </section>
      <section className="card stack rise" style={{ '--i': 4 }}>
        <div className="srow" style={{ padding: 0 }}><h2>Achievements</h2><Badge tone="accent">{unlocked} of {list.length}</Badge></div>
        <div className="ach">{list.map((a) => {
          const I = a.done ? a.i : Lock;
          return <div key={a.id} className={'ach-i' + (a.done ? '' : ' locked')}><span className="rowi-ic"><I size={20} /></span><b className="small">{a.t}</b><span className="muted small">{a.d}</span></div>;
        })}</div>
      </section>
    </>
  );
}

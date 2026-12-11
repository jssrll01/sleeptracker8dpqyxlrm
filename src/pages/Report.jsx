import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Printer, Share2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useGoal } from '../hooks/useStats';
import { score, status } from '../utils/sleep';
import { compare, summaryText, tips } from '../utils/stats';
import { fmtDate, fmtDur, fmtMin, fmtTs } from '../utils/time';
import { shareText } from '../utils/io';
import { Badge, Btn } from '../components/ui/Controls';
import { StateView } from '../components/ui/Feedback';

export default function Report() {
  const { s } = useSettings();
  const { sessions } = useData();
  const { push } = useToast();
  const goal = useGoal();
  const nav = useNavigate();
  const p = useMemo(() => compare(sessions, goal, 30).cur, [sessions, goal]);
  const tl = useMemo(() => tips(p, goal, s.h24), [p, goal, s.h24]);
  const head = <header className="ph"><h1>Sleep report</h1><p className="muted small">Last 30 days, created {fmtDate(Date.now(), s.dateFmt)}</p></header>;
  if (!p.n) {
    return <>{head}<div className="card"><StateView icon={FileText} title="Nothing to report yet" text="Log at least one night in the last 30 days to build a report." action="Log sleep" onAction={() => nav('/log')} /></div></>;
  }
  const stt = status(p.avgScore);
  const share = async () => {
    const r = await shareText('My sleep report', summaryText(p, s.h24, 'over the last 30 days'));
    if (r === 'copied') push({ text: 'Summary copied to clipboard' });
    else if (r === 'failed') push({ text: 'Sharing is not available here', tone: 'error' });
  };
  const K = [
    ['Nights logged', String(p.n)], ['Average sleep', fmtDur(p.avgDur)], ['Average score', p.avgScore + ' of 100'], ['Sleep debt', fmtDur(p.debt)],
    ['Average bedtime', fmtMin(p.avgBed, s.h24)], ['Average wake', fmtMin(p.avgWake, s.h24)],
    ['Consistency', p.consistency == null ? 'Not enough data' : p.consistency + ' / 100'], ['Goal', s.goalHours + ' hours']
  ];
  return (
    <>
      {head}
      <div className="grid2 no-print">
        <Btn icon={Printer} onClick={() => window.print()}>Print or PDF</Btn>
        <Btn variant="soft" icon={Share2} onClick={share}>Share</Btn>
      </div>
      <section className="card stack">
        <div className="srow" style={{ padding: 0 }}><h2>Summary</h2><Badge tone={stt.tone}>{stt.label}</Badge></div>
        <div className="grid2">{K.map((k) => <div key={k[0]} className="stat"><span className="muted small">{k[0]}</span><b>{k[1]}</b></div>)}</div>
      </section>
      <section className="card">
        <h2>Nights</h2>
        <div className="scroll-x"><table className="tbl">
          <thead><tr><th>Date</th><th>Bed</th><th>Wake</th><th>Sleep</th><th>Score</th></tr></thead>
          <tbody>{p.nights.slice().reverse().map((n) => (
            <tr key={n.id}><td>{fmtDate(n.wake, s.dateFmt)}</td><td>{fmtTs(n.bed, s.h24)}</td><td>{fmtTs(n.wake, s.h24)}</td><td>{fmtDur(n.dur)}</td><td>{score(n, goal).total}</td></tr>
          ))}</tbody>
        </table></div>
      </section>
      <section className="card stack">
        <h2>Recommendations</h2>
        {tl.map((t) => <div key={t.k}><b className="small">{t.title}</b><p className="muted small">{t.text}</p></div>)}
      </section>
    </>
  );
}

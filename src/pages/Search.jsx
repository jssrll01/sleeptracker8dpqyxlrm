import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Moon, Sun, Compass, Lightbulb, LifeBuoy } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { TIPS, FAQ } from '../data/content';
import { fmtDate, fmtDur } from '../utils/time';
import { Chip } from '../components/ui/Controls';
import { StateView } from '../components/ui/Feedback';

const PAGES = [
  { t: 'Home', d: 'Score, sleep timer and today', to: '/' }, { t: 'Log sleep', d: 'Record a night', to: '/log' },
  { t: 'Log a nap', d: 'Record a short daytime sleep', to: '/log?type=nap' }, { t: 'History', d: 'All records, search and filters', to: '/history' },
  { t: 'Insights', d: 'Trends, heatmap, chronotype and factors', to: '/insights' }, { t: 'Goals and achievements', d: 'Streaks, badges, challenges and weekly summary', to: '/goals' },
  { t: 'Wind-down routine', d: 'Bedtime checklist', to: '/tools?t=wind' }, { t: 'Breathing exercise', d: 'Guided 4-7-8, box and calm breathing', to: '/tools?t=breathe' },
  { t: 'Sleep sounds', d: 'Rain, ocean, fan and white noise with a timer', to: '/tools?t=sounds' }, { t: 'Sleep hygiene tips', d: 'Tips library', to: '/tools?t=tips' },
  { t: 'Printable report', d: 'Print, save as PDF or share', to: '/report' }, { t: 'Settings', d: 'Theme, goals, widgets, reminders, export and import', to: '/settings' },
  { t: 'Help and FAQ', d: 'About, questions and changelog', to: '/help' }
];
const SUGGEST = ['caffeine', 'nap', 'breathing', 'export', 'streak', 'score'];

function Item({ icon: I, title, sub, onClick }) {
  return (
    <button type="button" className="rowi" onClick={onClick}>
      <span className="rowi-ic"><I size={20} /></span>
      <span className="grow"><b>{title}</b><span className="muted small" style={{ display: 'block' }}>{sub}</span></span>
    </button>
  );
}

export default function Search() {
  const { s } = useSettings();
  const { sessions } = useData();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const res = useMemo(() => {
    if (t.length < 2) return null;
    const has = (...v) => v.join(' ').toLowerCase().includes(t);
    return {
      recs: sessions.filter((x) => has(x.notes || '', x.dream || '', (x.tags || []).join(' '), Object.keys(x.factors || {}).filter((k) => x.factors[k]).join(' '), fmtDate(x.wake, s.dateFmt), x.type)).sort((a, b) => b.wake - a.wake).slice(0, 20),
      pages: PAGES.filter((p) => has(p.t, p.d)),
      tips: TIPS.filter((x) => has(x.t, x.d, x.c)),
      faq: FAQ.filter((x) => has(x.q, x.a))
    };
  }, [t, sessions, s.dateFmt]);
  const count = res ? res.recs.length + res.pages.length + res.tips.length + res.faq.length : 0;
  return (
    <>
      <header className="ph"><h1>Search</h1><p className="muted small">Records, pages, tips and help in one place.</p></header>
      <div className="field" style={{ gap: 10 }}>
        <SearchIcon size={18} className="muted" />
        <input autoFocus style={{ flex: 1, border: 0, background: 'none', color: 'inherit', font: 'inherit', outline: 'none', minWidth: 0 }}
          value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search everything" aria-label="Search everything" />
      </div>
      {!res && <div className="chips">{SUGGEST.map((w) => <Chip key={w} onClick={() => setQ(w)}>{w}</Chip>)}</div>}
      {res && !count && <div className="card"><StateView icon={SearchIcon} title="No results" text={'Nothing matches "' + q.trim() + '".'} action="Clear search" onAction={() => setQ('')} /></div>}
      {res && res.pages.length > 0 && <section className="list"><span className="lbl">Pages and settings</span>{res.pages.map((p) => <Item key={p.to} icon={Compass} title={p.t} sub={p.d} onClick={() => nav(p.to)} />)}</section>}
      {res && res.recs.length > 0 && <section className="list"><span className="lbl">Records</span>{res.recs.map((x) => (
        <Item key={x.id} icon={x.type === 'nap' ? Sun : Moon} title={fmtDate(x.wake, s.dateFmt) + ', ' + fmtDur(x.dur)} sub={(x.dream || x.notes || (x.tags || []).join(', ') || 'Open to edit').slice(0, 80)} onClick={() => nav('/log?edit=' + x.id)} />
      ))}</section>}
      {res && res.tips.length > 0 && <section className="list"><span className="lbl">Tips</span>{res.tips.map((x) => <Item key={x.t} icon={Lightbulb} title={x.t} sub={x.d} onClick={() => nav('/tools?t=tips')} />)}</section>}
      {res && res.faq.length > 0 && <section className="list"><span className="lbl">Help</span>{res.faq.map((x) => <Item key={x.q} icon={LifeBuoy} title={x.q} sub={x.a} onClick={() => nav('/help')} />)}</section>}
    </>
  );
}

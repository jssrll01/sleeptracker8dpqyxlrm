import { useState } from 'react';
import { ChevronDown, Moon, Lock, RotateCcw } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { FAQ, CHANGELOG, VERSION } from '../data/content';
import { Badge, Btn } from '../components/ui/Controls';

function Faq({ q, a }) {
  const [o, setO] = useState(false);
  return (
    <div className="acc">
      <button type="button" className="acc-h" aria-expanded={o} onClick={() => setO(!o)}><span>{q}</span><ChevronDown size={18} className="chev" /></button>
      {o && <div className="acc-b"><p className="muted small">{a}</p></div>}
    </div>
  );
}

export default function Help() {
  const { set } = useSettings();
  return (
    <>
      <header className="ph"><h1>Help</h1><p className="muted small">About the app, common questions and what is new.</p></header>
      <section className="card stack rise">
        <div className="crow"><span className="avatar"><Moon size={22} /></span><div><h2>Sleep Tracker</h2><p className="muted small">Version {VERSION}</p></div></div>
        <p className="small muted">Sleep Tracker helps you log your sleep, understand your patterns and build habits that improve your rest. It is a wellness tool, not a medical device. If you have ongoing sleep problems, talk to a doctor.</p>
        <Btn variant="ghost" icon={RotateCcw} onClick={() => set({ onboarded: false })}>Replay the walkthrough</Btn>
      </section>
      <section className="card rise" style={{ '--i': 1 }}>
        <div className="crow"><span className="rowi-ic"><Lock size={20} /></span><div><b>Privacy</b><p className="muted small">All records and settings are stored in this browser only. There are no accounts, analytics or servers. Clearing browser data deletes them, so keep backups.</p></div></div>
      </section>
      <section className="card rise" style={{ '--i': 2 }}>
        <h2>Questions</h2>
        {FAQ.map((f) => <Faq key={f.q} q={f.q} a={f.a} />)}
      </section>
      <section className="card stack rise" style={{ '--i': 3 }}>
        <h2>Changelog</h2>
        {CHANGELOG.map((c) => (
          <div key={c.v} className="stack" style={{ gap: 8 }}>
            <div className="row"><Badge tone="accent">{c.v}</Badge><span className="muted small">{c.d}</span></div>
            {c.items.map((it) => <p key={it} className="small muted">{it}</p>)}
          </div>
        ))}
      </section>
    </>
  );
}

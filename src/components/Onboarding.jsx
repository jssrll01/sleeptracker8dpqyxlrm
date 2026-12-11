import { useState } from 'react';
import { Moon, Lock, Download, WifiOff } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { AVATARS } from '../data/content';
import { Btn, Slider } from './ui/Controls';
import { Sheet, TimePicker } from './ui/Overlay';

const POINTS = [
  { i: Lock, t: 'Your data stays on this device', d: 'Nothing is uploaded. There is no account and no tracking.' },
  { i: Download, t: 'Back up anytime', d: 'Export to JSON or CSV from Settings and import it on any device.' },
  { i: WifiOff, t: 'Works offline', d: 'Install it to your home screen and use it without a connection.' }
];

export default function Onboarding() {
  const { s, set } = useSettings();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(s.name);
  const finish = () => { set({ onboarded: true, name: name.trim().slice(0, 24) }); setStep(0); };
  return (
    <Sheet open={!s.onboarded} onClose={finish} title={['Welcome', 'Your goals', 'Private by design'][step]}
      footer={<>
        {step > 0 && <Btn variant="ghost" onClick={() => setStep(step - 1)}>Back</Btn>}
        <Btn onClick={() => (step < 2 ? setStep(step + 1) : finish())}>{step < 2 ? 'Next' : 'Get started'}</Btn>
      </>}>
      <div className="dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i === step ? 'on' : ''} />)}</div>
      {step === 0 && (
        <>
          <div className="state" style={{ padding: '8px 0' }}>
            <div className="state-ic pop"><Moon size={28} /></div>
            <p>Sleep Tracker records your nights, scores them and shows you what helps you rest.</p>
          </div>
          <div className="fld"><label className="lbl" htmlFor="ob-name">What should we call you?</label>
            <input id="ob-name" className="field" maxLength={24} value={name} placeholder="Your name (optional)" onChange={(e) => setName(e.target.value)} /></div>
          <div className="fld"><span className="lbl">Pick an avatar</span>
            <div className="swatches">{AVATARS.map((a) => {
              const I = a.i;
              return <button key={a.k} type="button" className={'avatar' + (s.avatar === a.k ? ' on' : '')} aria-label={a.l} aria-pressed={s.avatar === a.k} onClick={() => set({ avatar: a.k })}><I size={20} /></button>;
            })}</div></div>
        </>
      )}
      {step === 1 && (
        <>
          <div className="fld">
            <div className="srow" style={{ padding: 0 }}><span className="lbl">Sleep goal</span><b>{s.goalHours} hours</b></div>
            <Slider label="Sleep goal in hours" value={s.goalHours} min={5} max={11} step={0.5} onChange={(v) => set({ goalHours: v })} format={(v) => v + ' hours'} />
          </div>
          <div className="grid2">
            <div className="fld"><span className="lbl">Bedtime goal</span><TimePicker label="Bedtime goal" value={s.bedMin} onChange={(v) => set({ bedMin: v })} h24={s.h24} /></div>
            <div className="fld"><span className="lbl">Wake goal</span><TimePicker label="Wake goal" value={s.wakeMin} onChange={(v) => set({ wakeMin: v })} h24={s.h24} /></div>
          </div>
          <p className="muted small">Adults usually need 7 to 9 hours. You can change these anytime in Settings.</p>
        </>
      )}
      {step === 2 && (
        <div className="list">{POINTS.map((p) => {
          const I = p.i;
          return <div key={p.t} className="crow"><span className="rowi-ic"><I size={20} /></span><div><b>{p.t}</b><p className="muted small">{p.d}</p></div></div>;
        })}</div>
      )}
    </Sheet>
  );
}

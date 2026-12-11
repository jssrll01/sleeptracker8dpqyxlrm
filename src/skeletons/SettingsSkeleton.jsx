import Sk from './Sk';
export default function SettingsSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="40%" h={32} /><Sk w="60%" h={14} /></div>
      {[0, 1, 2].map((i) => <div key={i} className="card stack"><Sk w="35%" h={20} /><Sk h={44} /><Sk h={44} /></div>)}
    </>
  );
}

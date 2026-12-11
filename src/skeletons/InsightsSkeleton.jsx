import Sk from './Sk';
export default function InsightsSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="45%" h={32} /><Sk w="60%" h={14} /></div>
      <div className="grid2">{[0, 1, 2, 3].map((i) => <div key={i} className="card"><Sk h={64} /></div>)}</div>
      <div className="card"><Sk h={150} /></div>
    </>
  );
}

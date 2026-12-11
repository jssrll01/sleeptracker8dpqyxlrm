import Sk from './Sk';
export default function HistorySkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="45%" h={32} /><Sk w="30%" h={14} /></div>
      <Sk h={48} /><Sk h={40} />
      <div className="list">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="card"><Sk h={44} /></div>)}</div>
    </>
  );
}

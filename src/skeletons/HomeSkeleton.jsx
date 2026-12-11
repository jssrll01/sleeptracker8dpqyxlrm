import Sk from './Sk';
export default function HomeSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="40%" h={14} /><Sk w="70%" h={32} /></div>
      <div className="card"><div className="hero">
        <Sk w={132} h={132} r="50%" />
        <div className="grow stack" style={{ gap: 10 }}><Sk w={80} h={24} r={999} /><Sk w="60%" h={28} /><Sk w="80%" h={14} /></div>
      </div></div>
      <div className="grid2">{[0, 1, 2, 3].map((i) => <div key={i} className="card"><Sk h={64} /></div>)}</div>
      <div className="card"><Sk h={130} /></div>
    </>
  );
}

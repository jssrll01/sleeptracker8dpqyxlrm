import Sk from './Sk';
export default function GoalsSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="35%" h={32} /><Sk w="70%" h={14} /></div>
      <div className="card"><div className="hero"><Sk w={132} h={132} r="50%" /><div className="grow stack" style={{ gap: 8 }}><Sk w="50%" h={22} /><Sk h={14} /></div></div></div>
      <div className="card stack"><Sk w="30%" h={20} /><Sk h={60} /></div>
      <div className="card"><div className="grid2">{[0, 1, 2, 3].map((i) => <Sk key={i} h={90} r={14} />)}</div></div>
    </>
  );
}

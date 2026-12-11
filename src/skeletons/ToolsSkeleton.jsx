import Sk from './Sk';
export default function ToolsSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="50%" h={32} /><Sk w="65%" h={14} /></div>
      <Sk h={46} r={10} />
      <div className="card"><div className="hero"><Sk w={96} h={96} r="50%" /><div className="grow stack" style={{ gap: 8 }}><Sk w="40%" h={22} /><Sk h={14} /></div></div></div>
      <div className="card stack">{[0, 1, 2, 3, 4].map((i) => <Sk key={i} h={36} />)}</div>
    </>
  );
}

import Sk from './Sk';
export default function ReportSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="45%" h={32} /><Sk w="55%" h={14} /></div>
      <div className="grid2"><Sk h={46} r={10} /><Sk h={46} r={10} /></div>
      <div className="card"><div className="grid2">{[0, 1, 2, 3, 4, 5].map((i) => <Sk key={i} h={44} />)}</div></div>
      <div className="card stack">{[0, 1, 2, 3, 4, 5].map((i) => <Sk key={i} h={20} />)}</div>
    </>
  );
}

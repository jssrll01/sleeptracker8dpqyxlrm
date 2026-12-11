import Sk from './Sk';
export default function HelpSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="30%" h={32} /><Sk w="70%" h={14} /></div>
      <div className="card stack"><div className="row"><Sk w={46} h={46} r="50%" /><Sk w="40%" h={22} /></div><Sk h={14} /><Sk w="80%" h={14} /></div>
      <div className="card stack">{[0, 1, 2, 3, 4].map((i) => <Sk key={i} h={40} />)}</div>
    </>
  );
}

import Sk from './Sk';
export default function LogSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="50%" h={32} /><Sk w="70%" h={14} /></div>
      <div className="card stack"><Sk h={40} /><Sk h={48} /><div className="grid2"><Sk h={48} /><Sk h={48} /></div><Sk h={72} /></div>
      <div className="card stack"><Sk h={48} /><Sk h={48} /><Sk h={48} /></div>
    </>
  );
}

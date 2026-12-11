import Sk from './Sk';
export default function SearchSkeleton() {
  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-busy="true"><Sk w="35%" h={32} /><Sk w="60%" h={14} /></div>
      <Sk h={48} r={10} />
      <div className="chips">{[0, 1, 2, 3].map((i) => <Sk key={i} w={80} h={38} r={999} />)}</div>
    </>
  );
}

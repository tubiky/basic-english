import { Icon } from "./Icon";
export function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="row" style={{ gap: 2 }} aria-label={`별 ${n}개`}>
      {[1, 2, 3].map((i) => <span key={i} className={i <= n ? "star" : "star off"}><Icon name="star" size={size} /></span>)}
    </span>
  );
}

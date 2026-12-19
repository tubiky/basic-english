import Link from "next/link";
import { Icon } from "./Icon";
/** 연구 기간 동안 통제집단에게 잠긴 화면 */
export function Locked() {
  return (
    <div className="card" style={{ textAlign: "center", padding: 28 }}>
      <Icon name="lock" size={36} color="var(--dim)" />
      <div style={{ fontWeight: 900, marginTop: 10 }}>연구 기간 동안 잠겨 있어요</div>
      <div className="small muted" style={{ marginTop: 6, lineHeight: 1.7 }}>연구가 끝나면 열려요. 그동안 어휘와 문법을 공부해 주세요.</div>
      <Link href="/map" className="btn wide" style={{ marginTop: 14 }}>지도로</Link>
    </div>
  );
}

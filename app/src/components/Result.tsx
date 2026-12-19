"use client";
import { useEffect } from "react";
import { sfx } from "@/lib/sfx";
import { Stars } from "./Stars";

/** 한 판이 끝난 화면 */
export function Result({ title, cleared, stars, right, total, xp, children }: { title: string; cleared: boolean; stars?: number; right?: number; total?: number; xp: number; children?: React.ReactNode }) {
  useEffect(() => { if (cleared) sfx.clear(); }, [cleared]);
  return (
    <div className="pop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, paddingTop: 30, textAlign: "center" }}>
      <div className="title" style={{ fontSize: 34, color: cleared ? "var(--gold)" : "var(--orange)" }}>{cleared ? "클리어!" : "다시 도전!"}</div>
      <div className="muted">{title}</div>
      {stars !== undefined && <Stars n={stars} size={40} />}
      {total !== undefined && <div style={{ fontSize: 22, fontWeight: 900 }}>{right} / {total} 정답</div>}
      <div className="chip" style={{ color: "var(--gold)" }}>+{xp} XP · +{Math.floor(xp / 10)} 코인</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", marginTop: 10 }}>{children}</div>
    </div>
  );
}

"use client";
// 단어 도감: 세트별 단어와 익힘 정도 (복습 상자 단계)
import { useEffect, useState } from "react";
import { vocabSets } from "@/content";
import { getStore } from "@/store";
import type { SrsState } from "@/engine/srs";
import { speak } from "@/lib/speak";
import { Nav } from "@/components/Nav";

const LEVEL = [
  { name: "처음", color: "#2A3366" }, { name: "만남", color: "#5C668F" }, { name: "익숙", color: "#6FC3FF" },
  { name: "친구", color: "#7FE0B4" }, { name: "마스터", color: "#E8B84A" }, { name: "전설", color: "#FF8A5B" },
];

export default function Dex() {
  const [srs, setSrs] = useState<Map<string, SrsState>>(new Map());
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { getStore().allSrs().then((a) => setSrs(new Map(a.map((s) => [s.itemId, s])))); }, []);
  const sets = vocabSets();
  const seen = sets.flatMap((s) => s.words).filter((w) => srs.has(w.id)).length;
  const master = sets.flatMap((s) => s.words).filter((w) => (srs.get(w.id)?.box ?? 0) >= 4).length;
  return (
    <>
      <div className="page">
        <div>
          <div className="small muted">단어 도감</div>
          <h1 className="title" style={{ fontSize: 30, color: "var(--gold)" }}>모은 단어 {seen}개</h1>
          <div className="small muted" style={{ marginTop: 4 }}>마스터 {master}개 · 복습할 때마다 단계가 올라가요</div>
          <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {LEVEL.map((l) => <span key={l.name} className="small" style={{ padding: "3px 8px", borderRadius: 8, background: l.color, color: "#0E1328", fontWeight: 700 }}>{l.name}</span>)}
          </div>
        </div>
        {sets.map((s) => {
          const got = s.words.filter((w) => srs.has(w.id)).length;
          return (
            <div key={s.id} className="card">
              <button className="row" style={{ width: "100%", textAlign: "left" }} onClick={() => setOpen(open === s.id ? null : s.id)}>
                <div className="grow"><div style={{ fontWeight: 900 }}>세트 {s.no} · {s.theme}</div></div>
                <div className="small muted">{got} / 20</div>
              </button>
              {open === s.id && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 8, marginTop: 12 }}>
                  {s.words.map((w) => {
                    const b = srs.get(w.id)?.box ?? 0;
                    return (
                      <button key={w.id} onClick={() => speak(w.word)} style={{ textAlign: "left", padding: 10, borderRadius: 12, background: "#0B1030", borderLeft: `4px solid ${LEVEL[b].color}`, opacity: b ? 1 : 0.55 }}>
                        <div style={{ fontWeight: 900 }}>{w.word} <span className="ipa" style={{ fontSize: 13, fontWeight: 400 }}>{w.ipa}</span></div>
                        <div className="small muted">{b ? w.meaning : "???"}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Nav />
    </>
  );
}

"use client";
// 설명 카드 넘기기 (문법 던전, 소리의 신전 공통)
import { useState } from "react";
import { speak } from "@/lib/speak";
import { Icon } from "./Icon";

export type Lesson = { title: string; body: string; example?: string; example_en?: string; words?: { word: string; ipa: string }[] };
export function LessonCards({ cards, color, onDone, doneLabel = "문제 풀러 가기" }: { cards: Lesson[]; color: string; onDone: () => void; doneLabel?: string }) {
  const [i, setI] = useState(0);
  const c = cards[i];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
      <div className="row" style={{ gap: 6 }}>{cards.map((_, k) => <div key={k} style={{ flex: 1, height: 6, borderRadius: 3, background: k <= i ? color : "#252D5A" }} />)}</div>
      <div className="card pop" key={i} style={{ minHeight: 280, borderRadius: 22, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="title" style={{ fontSize: 22, color }}>{c.title}</div>
        <div style={{ fontSize: 16, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{c.body}</div>
        {c.example && (
          <div className="row" style={{ background: "#0B1030", borderRadius: 14, padding: 12, alignItems: "flex-start" }}>
            <div className="grow" style={{ lineHeight: 1.6 }}>{c.example}</div>
            <button className="iconbtn" style={{ width: 36, height: 36 }} onClick={() => speak(c.example_en || c.example!.split(/[가-힣(]/)[0].replace(/\s*\/\s*$/, ""), 0.9)} aria-label="예문 듣기"><Icon name="sound" size={18} color="var(--blue)" /></button>
          </div>
        )}
        {c.words && (
          <div className="row" style={{ flexWrap: "wrap" }}>
            {c.words.map((w) => (
              <button key={w.word} className="chip" onClick={() => speak(w.word)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <span>{w.word}</span><span className="ipa" style={{ fontSize: 14 }}>{w.ipa}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="row">
        <button className="btn ghost grow" disabled={i === 0} onClick={() => setI(i - 1)}>이전</button>
        {i + 1 < cards.length ? <button className="btn grow" onClick={() => setI(i + 1)}>다음</button> : <button className="btn grow" onClick={onDone}>{doneLabel}</button>}
      </div>
    </div>
  );
}

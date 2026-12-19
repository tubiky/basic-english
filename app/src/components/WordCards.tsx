"use client";
// 카드 수집: 단어 카드를 한 장씩 넘기며 소리·발음기호·뜻·예문을 익힌다.
import { useEffect, useState } from "react";
import type { Word } from "@/content/types";
import { speak, preload } from "@/lib/speak";
import { Icon } from "./Icon";

export function WordCards({ words, onDone }: { words: Word[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const w = words[i];
  useEffect(() => { preload(words.flatMap((x) => [x.word, x.example])); }, [words]);
  useEffect(() => { setFlip(false); const t = setTimeout(() => speak(w.word), 200); return () => clearTimeout(t); }, [w]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
      <div className="bar"><div style={{ width: `${((i + 1) / words.length) * 100}%`, background: "var(--green)" }} /></div>
      <div className="small muted" style={{ textAlign: "center" }}>카드 {i + 1} / {words.length} · 카드를 누르면 뒤집혀요</div>
      <button className="card pop" key={w.id + flip} onClick={() => setFlip(!flip)} style={{ minHeight: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, borderRadius: 24, borderColor: flip ? "var(--gold)" : "var(--line)" }}>
        {!flip ? (
          <>
            <div className="big">{w.word}</div>
            <div className="ipa" style={{ fontSize: 24 }}>{w.ipa}</div>
            <div className="small dim">{w.pos_ko}</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 26, fontWeight: 900 }}>{w.meaning}</div>
            <div style={{ fontSize: 17, lineHeight: 1.5 }}>{w.example}</div>
            <div className="small muted">{w.example_ko}</div>
            {w.note && <div className="small" style={{ color: "var(--mint)" }}>{w.note}</div>}
          </>
        )}
      </button>
      <div className="row" style={{ justifyContent: "center" }}>
        <button className="btn ghost" onClick={() => speak(w.word)}><Icon name="sound" size={18} />단어</button>
        <button className="btn ghost" onClick={() => speak(w.example, 0.8)}><Icon name="sound" size={18} />예문</button>
      </div>
      <div className="row">
        <button className="btn ghost grow" disabled={i === 0} onClick={() => setI(i - 1)}>이전</button>
        {i + 1 < words.length
          ? <button className="btn grow" onClick={() => setI(i + 1)}>다음 카드</button>
          : <button className="btn grow" onClick={onDone}>카드 수집 완료</button>}
      </div>
    </div>
  );
}

"use client";
// 녹음 연습: 원어민 소리 듣기 → 내 목소리 녹음 → 둘을 비교해 듣기 (→ AI 점수가 켜지면 % 표시)
import { useEffect, useRef, useState } from "react";
import { speak, preload } from "@/lib/speak";
import { canRecord, record, releaseMic, type Recording } from "@/lib/recorder";
import { scorePronunciation, type PronScore } from "@/lib/pronunciation";
import { sfx } from "@/lib/sfx";
import { Icon } from "./Icon";

export type PracticeItem = { word: string; ipa: string; target: string; partner?: { word: string; ipa: string } };

export function RecordPractice({ items, color, onDone }: { items: PracticeItem[]; color: string; onDone: (recorded: number) => void }) {
  const [i, setI] = useState(0);
  const [state, setState] = useState<"idle" | "rec" | "done">("idle");
  const [mine, setMine] = useState<Recording | null>(null);
  const [score, setScore] = useState<PronScore | null>(null);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  const stopRef = useRef<(() => void) | null>(null);
  const it = items[i];

  useEffect(() => { preload(items.flatMap((x) => [x.word, ...(x.partner ? [x.partner.word] : [])])); return () => releaseMic(); }, [items]);
  useEffect(() => { setState("idle"); setMine(null); setScore(null); const t = setTimeout(() => speak(it.word), 300); return () => clearTimeout(t); }, [it]);

  async function start() {
    setError("");
    try {
      const r = await record(3000);
      stopRef.current = r.stop;
      setState("rec");
      const got = await r.done;
      stopRef.current = null;
      setMine(got); setState("done"); setCount((c) => c + 1); sfx.right();
      new Audio(got.url).play().catch(() => {});
      scorePronunciation(got.blob, it.word).then(setScore);
    } catch {
      setState("idle");
      setError("마이크를 쓸 수 없어요. 브라우저에서 마이크 권한을 허용해 주세요.");
    }
  }

  if (!canRecord()) {
    return (
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontWeight: 700 }}>이 브라우저에서는 녹음을 할 수 없어요</div>
        <div className="small muted" style={{ marginTop: 6 }}>크롬이나 사파리 최신 버전에서 해 보세요.</div>
        <button className="btn wide" style={{ marginTop: 12 }} onClick={() => onDone(0)}>건너뛰기</button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
      <div className="bar"><div style={{ width: `${((i + (state === "done" ? 1 : 0)) / items.length) * 100}%`, background: color }} /></div>
      <div className="small muted" style={{ textAlign: "center" }}>녹음 연습 {i + 1} / {items.length} · 원어민 소리를 듣고 따라 말해 보세요</div>

      <div className="card" style={{ padding: "22px 18px", borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div className="chip small" style={{ color }}>{it.target} 소리</div>
        <div className="big">{it.word}</div>
        <div className="ipa" style={{ fontSize: 22 }}>{it.ipa}</div>
        <button className="btn ghost" onClick={() => speak(it.word)}><Icon name="sound" size={18} />원어민 소리</button>
        {it.partner && (
          <button className="small muted" onClick={() => speak(it.partner!.word)} style={{ marginTop: 4, textDecoration: "underline" }}>
            비교: {it.partner.word} {it.partner.ipa} 듣기
          </button>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "center" }}>
        {state === "rec" ? (
          <button onClick={() => stopRef.current?.()} className="pop" aria-label="녹음 멈추기"
            style={{ width: 92, height: 92, borderRadius: "50%", background: "var(--red)", boxShadow: "0 0 0 10px rgba(255,107,107,.25)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900 }}>
            멈춤
          </button>
        ) : (
          <button onClick={start} aria-label="녹음하기"
            style={{ width: 92, height: 92, borderRadius: "50%", background: color, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#0E1328", fontWeight: 900, gap: 2 }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            {state === "done" ? "다시" : "녹음"}
          </button>
        )}
      </div>
      <div className="small muted" style={{ textAlign: "center", minHeight: 18 }}>{state === "rec" ? "말해 보세요… (3초)" : error}</div>

      {state === "done" && mine && (
        <div className="card pop">
          <div className="row">
            <button className="btn ghost grow" onClick={() => speak(it.word)}><Icon name="sound" size={18} />원어민</button>
            <button className="btn ghost grow" onClick={() => new Audio(mine.url).play()}><Icon name="sound" size={18} />내 목소리</button>
          </div>
          {score ? (
            <div style={{ marginTop: 12 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="muted small">AI 발음 점수</span>
                <span className="title" style={{ fontSize: 28, color: score.accuracy >= 80 ? "var(--green)" : score.accuracy >= 60 ? "var(--gold)" : "var(--red)" }}>{Math.round(score.accuracy)}%</span>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {score.phonemes.map((p, k) => (
                  <span key={k} className="chip small" style={{ color: p.score >= 80 ? "var(--green)" : p.score >= 60 ? "var(--gold)" : "var(--red)" }}>[{p.ipa}] {Math.round(p.score)}</span>
                ))}
              </div>
              {(() => {
                const low = [...score.phonemes].sort((a, b) => a.score - b.score)[0];
                if (score.accuracy >= 85) return <div className="small" style={{ marginTop: 8, color: "var(--green)" }}>아주 좋아요! 원어민에 가까운 발음이에요.</div>;
                if (low && low.score < 70) return <div className="small" style={{ marginTop: 8, color: "var(--orange)" }}>[{low.ipa}] 소리를 더 연습해 보세요.{it.partner ? ` ${it.partner.word} 처럼 들렸을 수 있어요.` : ""}</div>;
                return null;
              })()}
            </div>
          ) : (
            <div className="small muted" style={{ marginTop: 10 }}>두 소리를 번갈아 들으며 {it.target} 소리가 비슷한지 비교해 보세요.</div>
          )}
        </div>
      )}

      <div className="row" style={{ marginTop: "auto" }}>
        <button className="btn ghost grow" onClick={() => onDone(count)}>그만하기</button>
        {i + 1 < items.length
          ? <button className="btn grow" disabled={state !== "done"} onClick={() => setI(i + 1)}>다음 단어</button>
          : <button className="btn grow" disabled={state !== "done"} onClick={() => onDone(count)}>녹음 연습 끝</button>}
      </div>
    </div>
  );
}

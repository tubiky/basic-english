"use client";
// 게임 껍데기: 문제 카드를 받아 보여 주고, 답을 엔진(createSession)에 넘긴다.
// 게임마다 다른 것은 variant(보통·콤보·보스)와 색, 시간 제한뿐이다.
import { useEffect, useMemo, useRef, useState } from "react";
import type { QuestionCard } from "@/engine/card";
import { nearMiss } from "@/engine/card";
import { SETTINGS } from "@/config/settings";
import type { Mode } from "@/engine/attempt";
import { createSession } from "@/engine/session";
import { getStore } from "@/store";
import { speak, speakVaried, preload } from "@/lib/speak";
import { sfx } from "@/lib/sfx";
import { Icon } from "./Icon";

// 듣고 구별하는 문제는 여러 화자의 목소리로 번갈아 들려준다 (HVPT)
const VARIED = new Set(["listening", "stress"]);
const say = (c: QuestionCard) => (VARIED.has(c.skill) ? speakVaried(c.audio!) : speak(c.audio!));

export type RunResult = { xp: number; right: number; total: number; rate: number; wrong: QuestionCard[] };

type Props = {
  cards: QuestionCard[];
  mode: Mode;
  variant?: "normal" | "combo" | "boss";
  timerSec?: number;
  /** 콤보 러시: 맞힐 때마다 시간이 줄어든다 (timerSec 대신) */
  rush?: boolean;
  color?: string;
  bossName?: string;
  onDone: (r: RunResult) => void;
};

export function QuizRunner({ cards, mode, variant = "normal", timerSec: fixedSec, rush, color = "var(--blue)", bossName = "보스", onDone }: Props) {
  const session = useMemo(() => createSession(getStore(), mode), [mode]);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const R = SETTINGS.comboRush;
  const timerSec = rush ? Math.max(R.minSec, R.startSec - right * R.stepSec) : fixedSec;
  const [combo, setCombo] = useState(0);
  const [xp, setXp] = useState(0);
  const [state, setState] = useState<{ correct: boolean; picked: string | number; near?: boolean } | null>(null);
  const [left, setLeft] = useState(timerSec ?? 0);
  const wrong = useRef<QuestionCard[]>([]);
  const started = useRef(Date.now());
  const card = cards[i];

  useEffect(() => {
    preload(cards.flatMap((c) => (c.audio && !VARIED.has(c.skill) ? [c.audio] : [])));
    preload(cards.flatMap((c) => (c.audio && VARIED.has(c.skill) ? [c.audio] : [])), true);
  }, [cards]);

  // 새 카드: 시간 재기 시작, 소리 문제면 자동 재생
  useEffect(() => {
    started.current = Date.now();
    setLeft(timerSec ?? 0);
    if (card?.audio && (["listening", "stress", "meaning", "spelling"].includes(card.skill))) {
      const t = setTimeout(() => say(card), 250);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, card]);

  // 콤보 러시: 시간 제한
  useEffect(() => {
    if (!timerSec || state) return;
    if (left <= 0) { submit(""); return; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, state, timerSec]);

  async function submit(resp: string | number) {
    if (state || !card) return;
    const r = await session.answer(card, resp, Date.now() - started.current);
    setState({ correct: r.correct, picked: resp, near: nearMiss(card, resp) });
    setCombo(r.combo);
    setXp((x) => x + r.xp);
    if (r.correct) { setRight((x) => x + 1); if (variant === "boss") sfx.hit(); else sfx.right(); }
    else { wrong.current.push(card); sfx.wrong(); }
    if (card.audio && card.skill !== "listening") speak(card.audio);
    if (r.correct) setTimeout(next, 700);
  }

  async function next() {
    if (i + 1 < cards.length) { setState(null); setI((x) => x + 1); return; }
    const res = await session.finish();
    onDone({ ...res, wrong: wrong.current });
  }

  if (!card) return null;
  const bossHp = Math.max(0, cards.length - right);
  return (
    <div className="col" style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
      <div className="bar"><div style={{ width: `${((i + (state ? 1 : 0)) / cards.length) * 100}%`, background: color }} /></div>

      {variant === "boss" ? (
        <div className="card row" style={{ background: "#2A1735", borderColor: "#6B3466" }}>
          <Monster />
          <div className="grow">
            <div className="small" style={{ color: "#E9B5E4" }}>{bossName}</div>
            <div className="bar" style={{ height: 12, marginTop: 6 }}><div style={{ width: `${(bossHp / cards.length) * 100}%`, background: "var(--red)" }} /></div>
            <div className="small muted" style={{ marginTop: 4 }}>체력 {bossHp} / {cards.length} · 80% 이상 맞히면 승리</div>
          </div>
        </div>
      ) : (
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
          <div><div className="small muted">문제</div><div style={{ fontSize: 22, fontWeight: 900 }}>{i + 1} / {cards.length}</div></div>
          {timerSec ? <div className="chip" style={{ color: left <= 3 ? "var(--red)" : "var(--text)" }}>{left}초</div> : null}
          <div style={{ textAlign: "right" }}>
            <div className="title" style={{ fontSize: 34, lineHeight: 1, color: combo >= 5 ? "var(--orange)" : combo >= 2 ? "var(--gold)" : "var(--dim)" }}>{combo}</div>
            <div className="small muted">콤보 · XP {xp}</div>
          </div>
        </div>
      )}

      <Prompt card={card} />
      <Answer key={card.id} card={card} state={state} onSubmit={submit} />

      <div className="feedback" style={{ color: state ? (state.correct ? "var(--green)" : "var(--red)") : undefined }}>
        {state ? (state.correct ? (combo >= 3 ? `${combo} 콤보!` : "정답!") : state.near ? "거의 맞았어요! 철자를 확인하세요" : "아쉬워요") : ""}
      </div>
      {state && !state.correct && (
        <div className="card pop" style={{ borderColor: "var(--red)" }}>
          <div className="small muted">{state.near ? "철자 비교" : "정답"}</div>
          {state.near ? <SpellDiff mine={String(state.picked).trim()} answer={answerText(card)} /> : <div style={{ fontSize: 18, fontWeight: 900, marginTop: 4 }}>{answerText(card)}</div>}
          {card.explain && <div className="small muted" style={{ marginTop: 6 }}>{card.explain}</div>}
          <button className="btn wide" style={{ marginTop: 12 }} onClick={next}>다음</button>
        </div>
      )}
    </div>
  );
}

/** 내 답과 정답을 글자 단위로 비교해 다른 글자를 표시 */
function SpellDiff({ mine, answer }: { mine: string; answer: string }) {
  const m = mine.toLowerCase(), a = answer.toLowerCase();
  let p = 0; while (p < m.length && p < a.length && m[p] === a[p]) p++;
  let s = 0; while (s < m.length - p && s < a.length - p && m[m.length - 1 - s] === a[a.length - 1 - s]) s++;
  const part = (t: string, color: string) => (
    <span>{t.slice(0, p)}<span style={{ color, textDecoration: "underline" }}>{t.slice(p, t.length - s) || "_"}</span>{t.slice(t.length - s)}</span>
  );
  return (
    <div style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 4, fontSize: 18, fontWeight: 900 }}>
      <div><span className="small muted" style={{ fontWeight: 400 }}>내 답 </span>{part(mine, "var(--red)")}</div>
      <div><span className="small muted" style={{ fontWeight: 400 }}>정답 </span>{part(answer, "var(--green)")}</div>
    </div>
  );
}

function answerText(c: QuestionCard) {
  const a = c.answer;
  return a.kind === "tap" ? a.parts.map((p, k) => (k === a.answer ? p.toUpperCase() : p)).join("-") : a.answer;
}

function Prompt({ card }: { card: QuestionCard }) {
  const isIpa = card.skill === "ipa" && !card.label;
  const label: Record<string, string> = {
    meaning: "이 단어의 뜻은?", ipa: "이 발음기호가 나타내는 단어는?", spelling: "들리는 단어를 쓰세요",
    listening: "들리는 단어는?", stress: "가장 세게 들리는 부분은?", grammar: "",
  };
  return (
    <div className="card" style={{ padding: "24px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, borderRadius: 24 }}>
      {(card.label ?? label[card.skill]) && (card.skill === "grammar"
        ? <div style={{ fontSize: 15, fontWeight: 700, color: "var(--mint)", textAlign: "center" }}>{card.label}</div>
        : <div className="small muted">{card.label ?? label[card.skill]}</div>)}
      {card.skill === "grammar" ? (
        card.prompt ? <div style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.5, textAlign: "center", whiteSpace: "pre-wrap" }}>{card.prompt}</div> : null
      ) : card.skill === "listening" ? null : card.skill === "stress" ? (
        <div className="big" style={{ fontSize: 32 }}>{card.audio}</div>
      ) : (
        <div className={`big ${isIpa ? "ipa" : ""}`} style={card.skill === "spelling" ? { fontSize: 28 } : undefined}>{card.prompt}</div>
      )}
      {card.sub && <div className={card.skill === "grammar" ? "small muted" : "ipa"} style={{ fontSize: card.skill === "grammar" ? 13 : 20 }}>{card.sub}</div>}
      {card.audio && (card.skill !== "ipa" || card.label) && (
        <button className="iconbtn" style={{ width: 56, height: 56, borderRadius: "50%", background: "#1E3A5C" }} onClick={() => say(card)} aria-label="듣기">
          <Icon name="sound" size={26} color="var(--blue)" />
        </button>
      )}
    </div>
  );
}

function Answer({ card, state, onSubmit }: { card: QuestionCard; state: { correct: boolean; picked: string | number } | null; onSubmit: (r: string | number) => void }) {
  const a = card.answer;
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<number[]>([]);

  if (a.kind === "pick") {
    const long = a.options.some((o) => o.length > 14);
    return (
      <div style={{ display: "grid", gridTemplateColumns: long ? "1fr" : "repeat(2,minmax(0,1fr))", gap: 10 }}>
        {a.options.map((o) => {
          const cls = state ? (o === a.answer ? "ok" : o === state.picked ? "no" : "") : "";
          return <button key={o} className={`opt ${cls}`} disabled={!!state} onClick={() => onSubmit(o)} style={{ fontSize: o.length > 10 ? 15 : 17 }}>{o}</button>;
        })}
      </div>
    );
  }
  if (a.kind === "tap") {
    return (
      <div className="row" style={{ justifyContent: "center", flexWrap: "wrap" }}>
        {a.parts.map((p, k) => {
          const cls = state ? (k === a.answer ? "ok" : k === state.picked ? "no" : "") : "";
          return <button key={k} className={`opt ${cls}`} style={{ minWidth: 76, fontSize: 22 }} disabled={!!state} onClick={() => onSubmit(k)}>{p}</button>;
        })}
      </div>
    );
  }
  if (a.kind === "order") {
    const line = picked.map((k) => a.tokens[k]).join(" ");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className={`card ${state && !state.correct ? "shake" : ""}`} style={{ minHeight: 64, display: "flex", flexWrap: "wrap", gap: 8, padding: 12 }}>
          {picked.map((k, n) => (
            <button key={n} className="chip" style={{ background: "#24407A" }} disabled={!!state} onClick={() => setPicked(picked.filter((_, m) => m !== n))}>{a.tokens[k]}</button>
          ))}
          {!picked.length && <span className="small dim">단어를 눌러 순서대로 놓으세요</span>}
        </div>
        <div className="row" style={{ flexWrap: "wrap", justifyContent: "center" }}>
          {a.tokens.map((t, k) => (
            <button key={k} className="chip" disabled={!!state || picked.includes(k)} style={{ opacity: picked.includes(k) ? 0.25 : 1 }} onClick={() => setPicked([...picked, k])}>{t}</button>
          ))}
        </div>
        {!state && <button className="btn wide" disabled={picked.length !== a.tokens.length} onClick={() => onSubmit(line)}>확인</button>}
      </div>
    );
  }
  // 직접 쓰기
  const spelling = card.skill === "spelling";
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSubmit(text); }} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {spelling && <div className="row" style={{ justifyContent: "center", gap: 6 }}>{a.answer.split("").map((ch, k) => <span key={k} style={{ width: 18, borderBottom: "3px solid var(--line)", textAlign: "center", color: "var(--dim)" }}>{k === 0 ? ch : ch === " " || ch === "-" ? ch : " "}</span>)}</div>}
      <input className={`input ${state && !state.correct ? "shake" : ""}`} value={text} onChange={(e) => setText(e.target.value)} disabled={!!state}
        autoFocus autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder={spelling ? "철자를 쓰세요" : "영어로 쓰세요"} style={spelling ? undefined : { fontSize: 17, textAlign: "left" }} />
      {!state && <button className="btn wide" type="submit" disabled={!text.trim()}>확인</button>}
    </form>
  );
}

export function Monster({ size = 54, color = "#8C4BB8" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M10 44c0-16 9-28 20-28s20 12 20 28c-4 2-8-2-10 0s-6 3-10 0-6 2-10 0-6 2-10 0z" fill={color} />
      <circle cx="23" cy="32" r="4" fill="#fff" /><circle cx="37" cy="32" r="4" fill="#fff" />
      <circle cx="24" cy="33" r="2" fill="#1B1030" /><circle cx="38" cy="33" r="2" fill="#1B1030" />
      <path d="M25 40q5 3 10 0" stroke="#1B1030" strokeWidth="2" fill="none" />
    </svg>
  );
}

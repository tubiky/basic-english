"use client";
// 연구용 발음·듣기 검사. 모든 학생·모든 회차가 같은 문항, 같은 순서.
// 1부 녹음(원어민 소리를 들려주지 않음) → 2부 듣고 고르기(연습과 다른 목소리, 다시 듣기 1번)
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import probe from "@/content/packs/probe.json";
import { useMe, probeAvailable } from "@/lib/me";
import { api } from "@/lib/api";
import { canRecord, getMic, record, releaseMic } from "@/lib/recorder";
import { toWav16k } from "@/lib/pronunciation";
import { useStudyTime } from "@/lib/studyTime";
import { Header } from "@/components/Header";

type Prod = { id: string; word: string; ipa: string; target: string; trained: boolean };
type Perc = { id: string; a: string; b: string; answer: string };
const PROD = probe.production as Prod[];
const PERC = probe.perception as Perc[];
const PHASE: Record<string, string> = { pre: "사전", post: "사후", delayed: "지연 사후" };

export default function ProbePage() {
  const { me, refresh } = useMe();
  const phase = probeAvailable(me);
  useStudyTime("probe", phase ?? undefined);
  const [step, setStep] = useState<"intro" | "mic" | "prod" | "percIntro" | "perc" | "finish" | "done">("intro");
  const [sessionId, setSessionId] = useState("");
  const [doneP, setDoneP] = useState<Set<string>>(new Set()), [doneS, setDoneS] = useState<Set<string>>(new Set());
  const [err, setErr] = useState("");

  if (!me) return null;
  if (!phase && step !== "done") return (
    <div className="page full"><Header back="/me" sub="발음 연구" title="발음 검사" color="var(--gold)" />
      <div className="card">지금 볼 수 있는 검사가 없어요. 검사 기간과 보호자 동의 확인 여부는 선생님께 물어보세요.</div></div>
  );

  async function begin() {
    setErr("");
    try {
      const r = await api<{ sessionId: string; doneProduction: string[]; donePerception: string[] }>("/api/probe/start", { phase });
      setSessionId(r.sessionId); setDoneP(new Set(r.doneProduction)); setDoneS(new Set(r.donePerception));
      if (r.doneProduction.length < PROD.length) setStep("mic");
      else if (r.donePerception.length < PERC.length) setStep("percIntro");
      else setStep("finish");
    } catch (x) { setErr((x as Error).message); }
  }

  return (
    <div className="page full">
      <Header back="/me" sub={`발음 연구 · ${PHASE[phase ?? "pre"] ?? ""} 검사`} title="발음 검사" color="var(--gold)" />
      {step === "intro" && (
        <div className="card" style={{ lineHeight: 1.8 }}>
          <div style={{ fontWeight: 900, fontSize: 18 }}>검사 안내 (약 15분)</div>
          <p><b>1부 녹음 {PROD.length}개</b> 화면의 단어를 보고 평소처럼 한 번 소리 내어 읽어요. 원어민 소리는 들려주지 않아요.</p>
          <p><b>2부 듣기 {PERC.length}문제</b> 단어를 듣고 둘 중 들은 단어를 골라요. 다시 듣기는 한 번만 돼요.</p>
          <p className="muted small">조용한 곳에서, 듣기는 이어폰을 끼고 해 주세요. 점수는 보여 주지 않아요. 중간에 멈추면 다음에 이어서 할 수 있어요.</p>
          {err && <div className="small" style={{ color: "var(--red)" }}>{err}</div>}
          <button className="btn wide" style={{ marginTop: 8 }} onClick={begin}>시작하기</button>
        </div>
      )}
      {step === "mic" && <MicCheck onOk={() => setStep("prod")} />}
      {step === "prod" && <ProductionPart sessionId={sessionId} done={doneP} onDone={() => { releaseMic(); setStep(doneS.size < PERC.length ? "percIntro" : "finish"); }} />}
      {step === "percIntro" && (
        <div className="card" style={{ lineHeight: 1.8 }}>
          <div style={{ fontWeight: 900, fontSize: 18 }}>2부 듣기</div>
          <p>이어폰을 끼고 소리 크기를 맞춰 주세요. 단어가 한 번 나오면 둘 중 들은 단어를 눌러요. 잘 모르겠으면 더 비슷하게 들린 쪽을 고르세요.</p>
          <button className="btn wide" onClick={() => setStep("perc")}>듣기 시작</button>
        </div>
      )}
      {step === "perc" && <PerceptionPart sessionId={sessionId} done={doneS} onDone={() => setStep("finish")} />}
      {step === "finish" && <Finish sessionId={sessionId} onDone={async () => { await refresh(); setStep("done"); }} />}
      {step === "done" && (
        <div className="card pop" style={{ textAlign: "center", padding: 30 }}>
          <div className="title" style={{ fontSize: 30, color: "var(--gold)" }}>검사 끝!</div>
          <div className="muted" style={{ marginTop: 8 }}>수고했어요. 결과는 연구가 끝난 뒤 선생님이 알려 줄 거예요.</div>
          <Link href="/" className="btn wide" style={{ marginTop: 16 }}>오늘 화면으로</Link>
        </div>
      )}
    </div>
  );
}

function MicCheck({ onOk }: { onOk: () => void }) {
  const [err, setErr] = useState("");
  if (!canRecord()) return <div className="card">이 브라우저에서는 녹음을 할 수 없어요. 크롬이나 사파리 최신 버전으로 열어 주세요.</div>;
  return (
    <div className="card" style={{ lineHeight: 1.8 }}>
      <div style={{ fontWeight: 900, fontSize: 18 }}>마이크 확인</div>
      <p>다음 화면에서 마이크 사용을 <b>허용</b>해 주세요.</p>
      {err && <div className="small" style={{ color: "var(--red)" }}>{err}</div>}
      <button className="btn wide" onClick={async () => { try { await getMic(); onOk(); } catch { setErr("마이크를 쓸 수 없어요. 브라우저 설정에서 마이크 권한을 허용해 주세요."); } }}>마이크 켜기</button>
    </div>
  );
}

function ProductionPart({ sessionId, done, onDone }: { sessionId: string; done: Set<string>; onDone: () => void }) {
  const todo = useMemo(() => PROD.filter((x) => !done.has(x.id)), [done]);
  const [i, setI] = useState(0);
  const [state, setState] = useState<"ready" | "rec" | "upload" | "error">("ready");
  const [err, setErr] = useState("");
  const stop = useRef<(() => void) | null>(null);
  const item = todo[i];
  const total = PROD.length, n = total - todo.length + i;

  async function go() {
    setErr(""); setState("rec");
    try {
      const r = await record(3000);
      stop.current = r.stop;
      const got = await r.done;
      stop.current = null;
      setState("upload");
      const wav = await toWav16k(got.blob);
      URL.revokeObjectURL(got.url);
      for (let t = 0; ; t++) {
        const fd = new FormData();
        fd.append("sessionId", sessionId); fd.append("itemId", item.id); fd.append("audio", wav);
        const res = await fetch("/api/probe/production", { method: "POST", body: fd });
        if (res.ok) break;
        if (t >= 2) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "저장하지 못했어요");
        await new Promise((ok) => setTimeout(ok, 1000 * (t + 1)));
      }
      if (i + 1 < todo.length) { setI(i + 1); setState("ready"); } else onDone();
    } catch (x) { setErr((x as Error).message || "녹음하지 못했어요"); setState("error"); }
  }
  useEffect(() => { if (!item) onDone(); }, [item, onDone]);
  if (!item) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <div className="bar"><div style={{ width: `${(n / total) * 100}%`, background: "var(--gold)" }} /></div>
      <div className="small muted" style={{ textAlign: "center" }}>1부 녹음 {n + 1} / {total}</div>
      <div className="card" style={{ padding: "40px 18px", borderRadius: 24, textAlign: "center" }}>
        <div className="small muted">이 단어를 읽어 주세요</div>
        <div className="big" style={{ fontSize: 52, marginTop: 10 }}>{item.word}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        {state === "rec" ? (
          <button onClick={() => stop.current?.()} style={{ width: 100, height: 100, borderRadius: "50%", background: "var(--red)", color: "#fff", fontWeight: 900, boxShadow: "0 0 0 10px rgba(255,107,107,.25)" }}>끝</button>
        ) : (
          <button disabled={state === "upload"} onClick={go} style={{ width: 100, height: 100, borderRadius: "50%", background: "var(--gold)", color: "#1B1030", fontWeight: 900 }}>
            {state === "upload" ? "저장 중" : state === "error" ? "다시 녹음" : "녹음"}
          </button>
        )}
      </div>
      <div className="small muted" style={{ textAlign: "center", minHeight: 20 }}>{state === "rec" ? "읽은 뒤 '끝'을 누르세요 (3초 뒤 자동으로 끝나요)" : err}</div>
    </div>
  );
}

function PerceptionPart({ sessionId, done, onDone }: { sessionId: string; done: Set<string>; onDone: () => void }) {
  const todo = useMemo(() => PERC.filter((x) => !done.has(x.id)), [done]);
  const [i, setI] = useState(0), [replays, setReplays] = useState(0), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const t0 = useRef(0);
  const item = todo[i];
  const total = PERC.length, n = total - todo.length + i;
  const audio = useRef<HTMLAudioElement | null>(null);
  // 반응 시간은 처음 소리가 나기 시작한 때부터 잰다
  const play = (first = false) => { if (!item) return; const a = new Audio(`/audio/probe/${item.answer}.mp3`); audio.current = a; if (first) a.onplaying = () => { t0.current = performance.now(); }; a.play().catch(() => setErr("소리를 재생하지 못했어요. 다시 듣기를 눌러 주세요.")); };
  useEffect(() => { if (!item) onDone(); }, [item, onDone]);
  useEffect(() => {
    if (!item) return;
    // 다음 소리를 미리 받아 둔다
    const nx = todo[i + 1]; if (nx) { const a = new Audio(`/audio/probe/${nx.answer}.mp3`); a.preload = "auto"; }
    setReplays(0); setErr(""); t0.current = performance.now();
    const t = setTimeout(() => play(true), 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, item]);
  if (!item) return null;
  // 보기 순서는 단어쌍 그대로 (a 왼쪽, b 오른쪽) - 모든 학생 동일
  async function choose(w: string) {
    setBusy(true); setErr("");
    try {
      await api("/api/probe/perception", { sessionId, itemId: item.id, response: w, rtMs: Math.round(performance.now() - t0.current), replays });
      if (i + 1 < todo.length) setI(i + 1); else onDone();
    } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <div className="bar"><div style={{ width: `${(n / total) * 100}%`, background: "var(--blue)" }} /></div>
      <div className="small muted" style={{ textAlign: "center" }}>2부 듣기 {n + 1} / {total}</div>
      <div className="card" style={{ padding: "30px 18px", borderRadius: 24, textAlign: "center" }}>
        <div className="small muted">들은 단어를 고르세요</div>
        <button className="btn ghost" style={{ marginTop: 14 }} disabled={replays >= 1} onClick={() => { setReplays(replays + 1); play(); }}>다시 듣기 {replays >= 1 ? "(끝)" : "(1번)"}</button>
      </div>
      <div className="grid2">
        {[item.a, item.b].map((w) => <button key={w} className="opt" style={{ minHeight: 90, fontSize: 26 }} disabled={busy} onClick={() => choose(w)}>{w}</button>)}
      </div>
      {err && <div className="small" style={{ color: "var(--red)", textAlign: "center" }}>{err}</div>}
    </div>
  );
}

function Finish({ sessionId, onDone }: { sessionId: string; onDone: () => void }) {
  const [err, setErr] = useState("");
  const cb = useRef(onDone); cb.current = onDone;
  useEffect(() => { api("/api/probe/finish", { sessionId }).then(() => cb.current(), (e) => setErr(e.message)); }, [sessionId]);
  return <div className="card">{err ? <span style={{ color: "var(--red)" }}>{err}</span> : "결과를 저장하는 중…"}</div>;
}

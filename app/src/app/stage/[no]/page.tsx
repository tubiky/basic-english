"use client";
// 어휘 스테이지: 카드 수집 → 룬 해독 → 메모리 매치 → 콤보 러시 → 스펠링 배틀 → 보스전
import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { vocabSets } from "@/content";
import { meaningCards, ipaCards, spellingCards } from "@/engine/generators";
import { rng, shuffle } from "@/engine/random";
import { stars as starsFor } from "@/engine/xp";
import { SETTINGS } from "@/config/settings";
import type { QuestionCard } from "@/engine/card";
import { useProfile } from "@/lib/profile";
import { Header } from "@/components/Header";
import { QuizRunner, type RunResult } from "@/components/QuizRunner";
import { WordCards } from "@/components/WordCards";
import { MemoryMatch } from "@/components/MemoryMatch";
import { Result } from "@/components/Result";
import { Stars } from "@/components/Stars";
import { Icon } from "@/components/Icon";
import { useStudyTime } from "@/lib/studyTime";

const STEPS = [
  { key: "cards", name: "카드 수집", desc: "소리·발음기호·뜻·예문 익히기" },
  { key: "rune", name: "룬 해독", desc: "발음기호만 보고 단어 고르기" },
  { key: "match", name: "메모리 매치", desc: "단어와 뜻 짝 맞추기" },
  { key: "combo", name: "콤보 러시", desc: "10초부터 맞힐수록 짧아지는 시간 안에 뜻 고르기" },
  { key: "spell", name: "스펠링 배틀", desc: "듣고 철자 쓰기" },
  { key: "boss", name: "보스전", desc: "80% 이상 맞히면 스테이지 클리어" },
] as const;

export default function StagePage() {
  const { no } = useParams<{ no: string }>();
  const sets = vocabSets();
  const set = sets.find((s) => s.no === Number(no));
  const { profile, finishRun } = useProfile();
  useStudyTime("stage", set?.id);
  const [step, setStep] = useState<number | null>(null);
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const [result, setResult] = useState<{ step: number; r?: RunResult; xp: number } | null>(null);
  const pool = useMemo(() => sets.flatMap((s) => s.words), [sets]);

  const cards = useMemo<QuestionCard[]>(() => {
    if (!set || step === null) return [];
    const r = rng(seed);
    const pick = (cs: QuestionCard[], n: number) => shuffle(cs, r).slice(0, n);
    switch (STEPS[step].key) {
      case "rune": return pick(ipaCards(set.words, seed), 10);
      case "combo": return pick(meaningCards(set, pool, seed), 12);
      case "spell": return pick(spellingCards(set), 10);
      case "boss": {
        const m = meaningCards(set, pool, seed), ip = ipaCards(set.words, seed + 1), sp = spellingCards(set);
        return shuffle(set.words.map((_, k) => [m, ip, sp][Math.floor(r() * 3)][k]), r);
      }
      default: return [];
    }
  }, [set, step, seed, pool]);

  if (!set) return <div className="page">스테이지를 찾을 수 없어요. <Link href="/map">지도로</Link></div>;
  if (!profile) return null;
  const id = set.id;
  const done = profile.progress[id] ?? 0;

  async function finish(k: number, xp: number, r?: RunResult) {
    const isBoss = STEPS[k].key === "boss";
    const st = isBoss && r ? starsFor(r.rate) : undefined;
    const bonus = isBoss && st ? SETTINGS.xp.bossClear : 0;
    const passed = !isBoss || (st ?? 0) > 0;
    await finishRun({ xp: xp + bonus, stageId: id, step: passed ? k + 1 : undefined, stars: st, kind: "stage" });
    setResult({ step: k, r, xp: xp + bonus });
  }

  const header = <Header sub={`시작의 숲 · ${set.theme}`} title={`스테이지 ${set.no}`} color="var(--green)" back="/map" />;

  if (result) {
    const k = result.step, isBoss = STEPS[k].key === "boss";
    const st = isBoss && result.r ? starsFor(result.r.rate) : undefined;
    const cleared = !isBoss || (st ?? 0) > 0;
    const nextSet = sets.find((s) => s.no === set.no + 1);
    return (
      <div className="page full">
        {header}
        <Result title={`${STEPS[k].name}`} cleared={cleared} stars={st} right={result.r?.right} total={result.r?.total} xp={result.xp}>
          {result.r && result.r.wrong.length > 0 && (
            <div className="card" style={{ textAlign: "left" }}>
              <div className="small muted">틀린 단어 (몬스터로 다시 나타나요)</div>
              <div className="row" style={{ flexWrap: "wrap", marginTop: 8 }}>
                {[...new Set(result.r.wrong.map((c) => c.itemId))].map((w) => <span key={w} className="chip">{w.slice(2)}</span>)}
              </div>
            </div>
          )}
          {cleared && k + 1 < STEPS.length && <button className="btn wide" onClick={() => { setResult(null); setSeed(seed + 7); setStep(k + 1); }}>다음: {STEPS[k + 1].name}</button>}
          {isBoss && cleared && nextSet && <Link className="btn wide" href={`/stage/${nextSet.no}`} onClick={() => { setResult(null); setStep(null); }}>다음 스테이지</Link>}
          <button className="btn ghost wide" onClick={() => { setResult(null); setSeed(seed + 13); setStep(k); }}>다시 하기</button>
          <button className="btn ghost wide" onClick={() => { setResult(null); setStep(null); }}>스테이지 목록</button>
        </Result>
      </div>
    );
  }

  if (step !== null) {
    const s = STEPS[step];
    return (
      <div className="page full">
        <div className="row">
          <button className="iconbtn" onClick={() => setStep(null)} aria-label="그만하기"><Icon name="x" /></button>
          <div className="grow"><div className="small muted">스테이지 {set.no} · {step + 1}/6 단계</div><h1 className="title" style={{ fontSize: 22, color: "var(--green)" }}>{s.name}</h1></div>
        </div>
        {s.key === "cards" && <WordCards words={set.words} onDone={() => finish(step, 20)} />}
        {s.key === "match" && <MemoryMatch words={set.words} seed={seed} onDone={({ tries, pairs }) => finish(step, Math.max(10, 40 - (tries - pairs) * 3))} />}
        {cards.length > 0 && (
          <QuizRunner key={`${step}-${seed}`} cards={cards} mode={s.key === "boss" ? "boss" : "stage"} variant={s.key === "boss" ? "boss" : s.key === "combo" ? "combo" : "normal"}
            rush={s.key === "combo"} color="var(--green)" bossName={`${set.theme}의 수호 몬스터`} onDone={(r) => finish(step, r.xp, r)} />
        )}
      </div>
    );
  }

  return (
    <div className="page full">
      {header}
      <div className="card row">
        <div className="grow"><div className="small muted">단어 20개</div><div style={{ fontWeight: 700, marginTop: 4, lineHeight: 1.6 }}>{set.words.slice(0, 8).map((w) => w.word).join(", ")} …</div></div>
        <Stars n={profile.stars[id] ?? 0} size={20} />
      </div>
      {STEPS.map((s, k) => {
        const open = k <= done;
        const ok = k < done;
        return (
          <button key={s.key} disabled={!open} onClick={() => { setSeed(seed + k); setStep(k); }} className="card row" style={{ textAlign: "left", borderColor: k === done ? "var(--green)" : undefined, opacity: open ? 1 : 0.45 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: ok ? "var(--green)" : s.key === "boss" ? "#3A1F3B" : "var(--panel2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: ok ? "#0E1328" : undefined }}>
              {ok ? <Icon name="check" size={20} /> : open ? k + 1 : <Icon name="lock" size={18} />}
            </div>
            <div className="grow"><div style={{ fontWeight: 900 }}>{s.name}</div><div className="small muted">{s.desc}</div></div>
            {open && <Icon name="next" color="var(--muted)" />}
          </button>
        );
      })}
    </div>
  );
}

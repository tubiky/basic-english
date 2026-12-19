"use client";
// 문법 던전: 설명 카드 → 확인 문제 12개 (10개 이상 통과)
import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { grammarUnits } from "@/content";
import { grammarCards } from "@/engine/generators";
import { stars as starsFor } from "@/engine/xp";
import { SETTINGS } from "@/config/settings";
import { useProfile } from "@/lib/profile";
import { Header } from "@/components/Header";
import { LessonCards } from "@/components/LessonCards";
import { QuizRunner, type RunResult } from "@/components/QuizRunner";
import { Result } from "@/components/Result";
import { useStudyTime } from "@/lib/studyTime";

export default function DungeonPage() {
  const { id } = useParams<{ id: string }>();
  const units = grammarUnits();
  const unit = units.find((u) => u.id === id);
  const { profile, finishRun } = useProfile();
  useStudyTime("dungeon", unit?.id);
  const [phase, setPhase] = useState<"learn" | "quiz" | "done">("learn");
  const [seed, setSeed] = useState(1);
  const [res, setRes] = useState<{ r: RunResult; xp: number } | null>(null);
  const cards = useMemo(() => (unit ? grammarCards(unit, seed) : []), [unit, seed]);
  if (!unit) return <div className="page">던전을 찾을 수 없어요. <Link href="/map">지도로</Link></div>;
  if (!profile) return null;

  const passed = res ? res.r.right >= SETTINGS.grammarPass : false;
  const next = units[units.indexOf(unit) + 1];
  return (
    <div className="page full">
      <Header sub={`문장 마을 · ${unit.floor}`} title={unit.title} color="var(--mint)" back="/map" />
      {phase === "learn" && <LessonCards cards={unit.cards} color="var(--mint)" onDone={() => setPhase("quiz")} />}
      {phase === "quiz" && (
        <QuizRunner key={seed} cards={cards} mode="dungeon" color="var(--mint)" onDone={async (r) => {
          const ok = r.right >= SETTINGS.grammarPass;
          const st = ok ? Math.max(1, starsFor(r.rate)) as 1 | 2 | 3 : 0;
          const xp = r.xp + (ok ? SETTINGS.xp.stageClear : 0);
          await finishRun({ xp, stageId: unit.id, stars: st, kind: "dungeon" });
          setRes({ r, xp }); setPhase("done");
        }} />
      )}
      {phase === "done" && res && (
        <Result title={`${unit.floor} · 12문제 중 ${SETTINGS.grammarPass}개 이상 통과`} cleared={passed} stars={passed ? Math.max(1, starsFor(res.r.rate)) : 0} right={res.r.right} total={res.r.total} xp={res.xp}>
          {passed && next && <Link className="btn wide" href={`/dungeon/${next.id}`} onClick={() => { setPhase("learn"); setRes(null); }}>다음 층: {next.title}</Link>}
          <button className="btn ghost wide" onClick={() => { setSeed(seed + 1); setRes(null); setPhase("quiz"); }}>문제 다시 풀기</button>
          <button className="btn ghost wide" onClick={() => { setRes(null); setPhase("learn"); }}>설명 다시 보기</button>
        </Result>
      )}
    </div>
  );
}

"use client";
// 소리의 신전: 설명·룬 카드 → 소리 구별 + 룬 해독 + 강세 맞히기
import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ipaTrials } from "@/content";
import { ipaCards, pairCards, stressCards, homophoneCards } from "@/engine/generators";
import { rng, shuffle } from "@/engine/random";
import { stars as starsFor } from "@/engine/xp";
import { SETTINGS } from "@/config/settings";
import { useProfile } from "@/lib/profile";
import { Header } from "@/components/Header";
import { LessonCards, type Lesson } from "@/components/LessonCards";
import { QuizRunner, type RunResult } from "@/components/QuizRunner";
import { Result } from "@/components/Result";
import { Locked } from "@/components/Locked";
import { useMe, soundTrainingLocked } from "@/lib/me";
import { useStudyTime } from "@/lib/studyTime";

export default function TemplePage() {
  const { no } = useParams<{ no: string }>();
  const trials = ipaTrials();
  const t = trials.find((x) => x.no === Number(no));
  const { profile, finishRun } = useProfile();
  const { me } = useMe();
  useStudyTime("temple", t?.id);
  const [phase, setPhase] = useState<"learn" | "quiz" | "done">("learn");
  const [seed, setSeed] = useState(() => Date.now() % 10000);
  const [res, setRes] = useState<{ r: RunResult; xp: number; st: number } | null>(null);

  const lessons = useMemo<Lesson[]>(() => t ? [
    ...t.cards.map((c) => ({ title: c.title, body: c.body })),
    ...t.runes.map((r) => ({ title: `룬 ${r.symbol}`, body: r.desc + "\n단어를 눌러 소리를 들어 보세요.", words: r.words })),
  ] : [], [t]);
  const cards = useMemo(() => {
    if (!t) return [];
    const r = rng(seed);
    return [...shuffle(pairCards(t, seed), r).slice(0, 8), ...shuffle(homophoneCards(t, seed), r).slice(0, 6), ...shuffle(ipaCards(t.decode, seed), r).slice(0, 8), ...shuffle(stressCards(t), r).slice(0, 8)];
  }, [t, seed]);

  if (!t) return <div className="page">수련을 찾을 수 없어요. <Link href="/map">지도로</Link></div>;
  if (!profile) return null;
  if (soundTrainingLocked(me)) return <div className="page full"><Header sub="소리의 신전" title={t.rune_title} color="var(--orange)" back="/map" /><Locked /></div>;
  const next = trials[trials.indexOf(t) + 1];
  return (
    <div className="page full">
      <Header sub={`소리의 신전 · 수련 ${t.no}`} title={t.rune_title} color="var(--orange)" back="/map" />
      {phase === "learn" && <LessonCards cards={lessons} color="var(--orange)" onDone={() => setPhase("quiz")} doneLabel="수련 시작" />}
      {phase === "quiz" && (
        <QuizRunner key={seed} cards={cards} mode="trial" color="var(--orange)" onDone={async (r) => {
          const st = starsFor(r.rate);
          const xp = r.xp + (st ? SETTINGS.xp.stageClear : 0);
          await finishRun({ xp, stageId: t.id, stars: st, kind: "trial" });
          setRes({ r, xp, st }); setPhase("done");
        }} />
      )}
      {phase === "done" && res && (
        <Result title={`${t.title} · 80% 이상이면 통과`} cleared={res.st > 0} stars={res.st} right={res.r.right} total={res.r.total} xp={res.xp}>
          {res.st > 0 && next && <Link className="btn wide" href={`/temple/${next.no}`} onClick={() => { setPhase("learn"); setRes(null); }}>다음 수련: {next.title}</Link>}
          <button className="btn ghost wide" onClick={() => { setSeed(seed + 1); setRes(null); setPhase("quiz"); }}>다시 수련하기</button>
          <button className="btn ghost wide" onClick={() => { setRes(null); setPhase("learn"); }}>설명 다시 보기</button>
        </Result>
      )}
    </div>
  );
}

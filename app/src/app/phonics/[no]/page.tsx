"use client";
// 파닉스: 소리 카드 → 듣고 고르기 → 녹음 연습
import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { phonicsUnits } from "@/content";
import { pairCards, soundLetterCards } from "@/engine/generators";
import { rng, shuffle } from "@/engine/random";
import { stars as starsFor } from "@/engine/xp";
import { SETTINGS } from "@/config/settings";
import { useProfile } from "@/lib/profile";
import { Header } from "@/components/Header";
import { LessonCards, type Lesson } from "@/components/LessonCards";
import { QuizRunner, type RunResult } from "@/components/QuizRunner";
import { RecordPractice, type PracticeItem } from "@/components/RecordPractice";
import { Result } from "@/components/Result";
import { Locked } from "@/components/Locked";
import { useMe, soundTrainingLocked } from "@/lib/me";
import { useStudyTime } from "@/lib/studyTime";

const COLOR = "#B38CFF";

export default function PhonicsPage() {
  const { no } = useParams<{ no: string }>();
  const units = phonicsUnits();
  const u = units.find((x) => x.no === Number(no));
  const { profile, finishRun } = useProfile();
  const { me } = useMe();
  useStudyTime("phonics", u?.id);
  const [phase, setPhase] = useState<"learn" | "quiz" | "record" | "done">("learn");
  const [seed, setSeed] = useState(() => Date.now() % 10000);
  const [res, setRes] = useState<{ r: RunResult; st: number } | null>(null);
  const [recorded, setRecorded] = useState(0);

  const lessons = useMemo<Lesson[]>(() => u ? [
    ...u.cards.map((c) => ({ title: c.title, body: c.body })),
    ...u.sounds.map((s) => ({ title: `${s.label}  ${s.symbol}`, body: s.desc + "\n단어를 눌러 소리를 들어 보세요.", words: s.words })),
  ] : [], [u]);

  const cards = useMemo(() => {
    if (!u) return [];
    const r = rng(seed);
    if (u.kind === "contrast") return shuffle(pairCards(u, seed), r);
    return [...shuffle(soundLetterCards(u, seed), r).slice(0, 12), ...shuffle(pairCards(u, seed), r).slice(0, 6)];
  }, [u, seed]);

  const practice = useMemo<PracticeItem[]>(() => {
    if (!u) return [];
    if (u.kind === "contrast") {
      const sym = (ipa: string, i: number) => u.sounds.find((s) => ipa.includes(s.symbol.slice(1, -1)))?.symbol ?? u.sounds[i]?.symbol ?? "";
      return u.pairs.slice(0, 8).flatMap((p) => [
        { word: p.a, ipa: p.a_ipa, target: sym(p.a_ipa, 0), partner: { word: p.b, ipa: p.b_ipa } },
        { word: p.b, ipa: p.b_ipa, target: sym(p.b_ipa, 1), partner: { word: p.a, ipa: p.a_ipa } },
      ]);
    }
    return u.sounds.map((s) => ({ word: s.words[0].word, ipa: s.words[0].ipa, target: s.symbol }));
  }, [u]);

  if (!u) return <div className="page">수련을 찾을 수 없어요. <Link href="/map">지도로</Link></div>;
  if (!profile) return null;
  if (soundTrainingLocked(me)) return <div className="page full"><Header sub="파닉스" title={u.title} color={COLOR} back="/map" /><Locked /></div>;
  const next = units[units.indexOf(u) + 1];

  return (
    <div className="page full">
      <Header sub={`파닉스 · ${u.kind === "contrast" ? "소리 비교" : "글자와 소리"} ${u.no}`} title={u.title} color={COLOR} back="/map" />
      {phase === "learn" && <LessonCards cards={lessons} color={COLOR} onDone={() => setPhase("quiz")} doneLabel="듣고 고르기" />}
      {phase === "quiz" && (
        <QuizRunner key={seed} cards={cards} mode="trial" color={COLOR} onDone={(r) => { setRes({ r, st: starsFor(r.rate) }); setPhase("record"); }} />
      )}
      {phase === "record" && (
        <RecordPractice items={practice} color={COLOR} onDone={async (n) => {
          setRecorded(n);
          const st = res?.st ?? 0;
          await finishRun({ xp: (res?.r.xp ?? 0) + n * 3 + (st ? SETTINGS.xp.stageClear : 0), stageId: u.id, stars: st as 0 | 1 | 2 | 3, kind: "trial" });
          setPhase("done");
        }} />
      )}
      {phase === "done" && res && (
        <Result title={`${u.title} · 듣기 80% 이상이면 통과 · 녹음 ${recorded}개`} cleared={res.st > 0} stars={res.st} right={res.r.right} total={res.r.total}
          xp={res.r.xp + recorded * 3 + (res.st ? SETTINGS.xp.stageClear : 0)}>
          {res.st > 0 && next && <Link className="btn wide" href={`/phonics/${next.no}`} onClick={() => { setPhase("learn"); setRes(null); }}>다음: {next.title}</Link>}
          <button className="btn ghost wide" onClick={() => { setSeed(seed + 1); setRes(null); setPhase("quiz"); }}>듣기 다시 하기</button>
          <button className="btn ghost wide" onClick={() => setPhase("record")}>녹음 연습 다시 하기</button>
          <button className="btn ghost wide" onClick={() => { setRes(null); setPhase("learn"); }}>소리 카드 다시 보기</button>
        </Result>
      )}
    </div>
  );
}

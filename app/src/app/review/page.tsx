"use client";
// 몬스터 복습: 잊을 때가 된 단어·문제를 몬스터로 물리친다.
import { useEffect, useState } from "react";
import Link from "next/link";
import { getStore } from "@/store";
import { reviewCards } from "@/lib/review";
import { useMe, soundTrainingLocked } from "@/lib/me";
import type { QuestionCard } from "@/engine/card";
import { useProfile } from "@/lib/profile";
import { Header } from "@/components/Header";
import { QuizRunner, Monster, type RunResult } from "@/components/QuizRunner";
import { Result } from "@/components/Result";
import { useStudyTime } from "@/lib/studyTime";

export default function ReviewPage() {
  const { finishRun } = useProfile();
  useStudyTime("review");
  const { me } = useMe();
  const locked = soundTrainingLocked(me);
  const [cards, setCards] = useState<QuestionCard[] | null>(null);
  const [total, setTotal] = useState(0);
  const [res, setRes] = useState<{ r: RunResult } | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    getStore().dueSrs(Date.now()).then((d) => {
      // 통제집단은 연구 기간 동안 소리 연습 복습도 빼고 낸다
      const due = locked ? d.filter((x) => !/^(pair|letter|homo|stress)/.test(x.itemId)) : d;
      const cards = reviewCards(due, Date.now() % 9973).filter((c) => !locked || !["listening", "stress"].includes(c.skill) && !c.id.startsWith("homo"));
      setTotal(due.length); setCards(cards);
    });
  }, [round, locked]);

  return (
    <div className="page full">
      <Header sub="잊혀 가는 단어 몬스터" title="몬스터 복습" color="var(--orange)" back="/" />
      {cards && cards.length === 0 && !res && (
        <div className="card" style={{ textAlign: "center", padding: 30 }}>
          <Monster size={80} color="#3FBF8F" />
          <div style={{ fontWeight: 900, fontSize: 18, marginTop: 10 }}>지금은 나타난 몬스터가 없어요</div>
          <div className="small muted" style={{ marginTop: 6 }}>배운 단어는 1·3·7·14·30일 뒤에 몬스터로 다시 나타나요.</div>
          <Link href="/map" className="btn wide" style={{ marginTop: 16 }}>새 스테이지 하러 가기</Link>
        </div>
      )}
      {cards && cards.length > 0 && !res && (
        <>
          <div className="small muted">몬스터 {total}마리 중 {cards.length}마리와 싸워요</div>
          <QuizRunner key={round} cards={cards} mode="review" variant="boss" color="var(--orange)" bossName="몬스터 무리"
            onDone={async (r) => { await finishRun({ xp: r.xp, kind: "review", count: r.right }); setRes({ r }); }} />
        </>
      )}
      {res && (
        <Result title={`몬스터 ${res.r.right}마리 물리침`} cleared={res.r.rate >= 0.6} right={res.r.right} total={res.r.total} xp={res.r.xp}>
          <div className="small muted">틀린 몬스터는 내일 다시 나타나요.</div>
          {total > res.r.total && <button className="btn wide" onClick={() => { setRes(null); setCards(null); setRound(round + 1); }}>남은 몬스터와 싸우기</button>}
          <Link href="/" className="btn ghost wide">오늘 화면으로</Link>
        </Result>
      )}
    </div>
  );
}

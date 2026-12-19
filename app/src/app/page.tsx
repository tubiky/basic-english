"use client";
// 오늘: 내 상태, 몬스터 복습, 오늘의 목표, 이어서 할 곳
import { useEffect, useState } from "react";
import Link from "next/link";
import { vocabSets, grammarUnits, ipaTrials, phonicsUnits } from "@/content";
import { getStore } from "@/store";
import { useProfile } from "@/lib/profile";
import { quests, unlocked } from "@/lib/progress";
import { levelFromXp } from "@/engine/xp";
import { titleFor } from "@/config/settings";
import { Nav } from "@/components/Nav";
import { Icon } from "@/components/Icon";
import { Monster } from "@/components/QuizRunner";
import { InstallCard } from "@/components/InstallCard";
import { useMe, probeAvailable, soundTrainingLocked } from "@/lib/me";

function nextOf<T extends { id: string }>(list: T[], stars: Record<string, number>) {
  const ids = list.map((x) => x.id);
  return list.find((x, i) => unlocked({ stars } as never, ids, i) && !(stars[x.id] ?? 0)) ?? list[list.length - 1];
}

export default function Home() {
  const { profile } = useProfile();
  const { me } = useMe();
  const [due, setDue] = useState(0);
  const [mastered, setMastered] = useState(0);
  useEffect(() => {
    getStore().dueSrs(Date.now()).then((d) => setDue(d.length));
    getStore().allSrs().then((a) => setMastered(a.filter((s) => s.itemId.startsWith("w-") && s.box >= 4).length));
  }, [profile]);
  if (!profile) return <div className="page" />;

  const lv = levelFromXp(profile.xp);
  const qs = quests(profile, due);
  const set = nextOf(vocabSets(), profile.stars);
  const unit = nextOf(grammarUnits(), profile.stars);
  const trial = nextOf(ipaTrials(), profile.stars);
  const ph = nextOf(phonicsUnits(), profile.stars);
  const totalWords = 2000;

  return (
    <>
      <div className="page">
        <div className="row" style={{ gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "#1E2650", border: "2px solid var(--gold)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="star" size={28} color="var(--gold)" width={1.8} />
          </div>
          <div className="grow">
            <div className="small muted">Lv.{lv.level} · {titleFor(lv.level)}</div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{profile.nickname}</div>
            <div className="bar" style={{ marginTop: 6 }}><div style={{ width: `${(lv.into / lv.need) * 100}%` }} /></div>
            <div className="small muted" style={{ marginTop: 3 }}>XP {lv.into} / {lv.need} · 코인 {profile.coins}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "6px 10px", borderRadius: 12, background: "#2A1E2A" }}>
            <Icon name="fire" color="var(--orange)" />
            <div style={{ fontSize: 15, fontWeight: 900, color: "var(--orange)" }}>{profile.streak.count}일</div>
          </div>
        </div>

        {probeAvailable(me) && (
          <Link href="/probe" className="row" style={{ gap: 14, padding: 16, borderRadius: 18, background: "#3A3018", border: "1px solid var(--gold)" }}>
            <Icon name="star" size={34} color="var(--gold)" />
            <div className="grow"><div className="small" style={{ color: "#F5D27A" }}>발음 연구</div><div className="title" style={{ fontSize: 20 }}>발음 검사를 봐 주세요</div></div>
            <span className="btn">시작</span>
          </Link>
        )}

        <Link href="/review" className="row" style={{ gap: 14, padding: 16, borderRadius: 18, background: "#3A1F3B", border: "1px solid #6B3466" }}>
          <Monster />
          <div className="grow">
            <div className="small" style={{ color: "#E9B5E4" }}>{due ? "잊혀 가는 단어 몬스터 출현!" : "몬스터가 잠잠해요"}</div>
            <div className="title" style={{ fontSize: 22 }}>몬스터 {due}마리</div>
          </div>
          <span style={{ padding: "10px 14px", borderRadius: 12, background: due ? "#FF7A59" : "#4A3050", color: "#1B1030", fontWeight: 900, fontSize: 14 }}>{due ? "물리치기" : "확인"}</span>
        </Link>

        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div style={{ fontWeight: 700 }}>오늘의 목표</div>
            <div className="small muted">{qs.filter((q) => q.done).length} / {qs.length} 완료</div>
          </div>
          <div className="bar" style={{ height: 10, marginTop: 10 }}><div style={{ width: `${(qs.filter((q) => q.done).length / qs.length) * 100}%`, background: "var(--green)" }} /></div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
            {qs.map((q) => (
              <div key={q.label} className="row" style={{ gap: 8 }}>
                <Icon name={q.done ? "check" : "circle"} size={18} color={q.done ? "var(--green)" : "#5C668F"} width={q.done ? 2.4 : 2} />
                <span style={q.done ? { color: "var(--muted)", textDecoration: "line-through" } : undefined}>{q.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid2">
          <Link href={`/stage/${set.no}`} style={{ padding: 14, borderRadius: 18, background: "#14304A", border: "1px solid #22507A", display: "flex", flexDirection: "column", gap: 6 }}>
            <Icon name="chart" size={28} color="var(--blue)" width={1.8} />
            <div className="small" style={{ color: "#9CCBF0" }}>어휘 · 시작의 숲</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>스테이지 {set.no}</div>
            <div className="small" style={{ color: "#9CCBF0" }}>{set.theme} · {profile.progress[set.id] ?? 0}/6 단계</div>
          </Link>
          <Link href={`/dungeon/${unit.id}`} style={{ padding: 14, borderRadius: 18, background: "#1F3A2E", border: "1px solid #2F6B4E", display: "flex", flexDirection: "column", gap: 6 }}>
            <Icon name="tower" size={28} color="var(--mint)" width={1.8} />
            <div className="small" style={{ color: "#A6E3C7" }}>문법 · 문장 마을</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>던전 {unit.id}</div>
            <div className="small" style={{ color: "#A6E3C7" }}>{unit.title}</div>
          </Link>
        </div>

        {!soundTrainingLocked(me) && <div className="grid2">
          <Link href={`/phonics/${ph.no}`} style={{ padding: 14, borderRadius: 18, background: "#1C1830", border: "1px solid #4A3A78", display: "flex", flexDirection: "column", gap: 6 }}>
            <Icon name="sound" size={28} color="#B38CFF" />
            <div className="small" style={{ color: "#CDB8FF" }}>파닉스 · {ph.no}</div>
            <div style={{ fontWeight: 900, fontSize: 16 }}>{ph.title}</div>
          </Link>
          <Link href={`/temple/${trial.no}`} style={{ padding: 14, borderRadius: 18, background: "#2A1A16", border: "1px solid #6A3A28", display: "flex", flexDirection: "column", gap: 6 }}>
            <Icon name="rune" size={28} color="var(--orange)" />
            <div className="small" style={{ color: "#F3B79E" }}>소리의 신전 · 수련 {trial.no}</div>
            <div style={{ fontWeight: 900, fontSize: 16 }}>{trial.title}</div>
          </Link>
        </div>}

        <Link href="/dex" className="card row" style={{ gap: 14 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 13, color: "var(--gold)" }}>{Math.round((mastered / totalWords) * 100)}%</div>
          <div className="grow">
            <div className="small muted">단어 도감</div>
            <div style={{ fontWeight: 900, fontSize: 20 }}>{mastered} <span style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>/ 2,000 마스터</span></div>
          </div>
          <Icon name="next" color="var(--muted)" />
        </Link>
        <InstallCard />
      </div>
      <Nav />
    </>
  );
}

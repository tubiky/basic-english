"use client";
// 모험 지도: 지역별 스테이지. 앞 스테이지를 깨야 다음이 열린다.
import { useState } from "react";
import Link from "next/link";
import { vocabSets, grammarUnits, ipaTrials, phonicsUnits } from "@/content";
import { useProfile } from "@/lib/profile";
import { unlocked } from "@/lib/progress";
import { Nav } from "@/components/Nav";
import { Stars } from "@/components/Stars";
import { Icon } from "@/components/Icon";
import { Locked } from "@/components/Locked";
import { useMe, soundTrainingLocked } from "@/lib/me";

type Node = { id: string; label: string; sub: string; href: string };
const TABS = [
  { key: "forest", name: "시작의 숲", color: "#3FBF8F", bg: "#10251E", desc: "초등 기초 어휘" },
  { key: "village", name: "문장 마을", color: "#7FE0B4", bg: "#12262A", desc: "문법 A단계 · 문장의 기초" },
  { key: "phonics", name: "파닉스", color: "#B38CFF", bg: "#1C1830", desc: "글자와 소리 · 비슷한 소리 비교와 녹음" },
  { key: "temple", name: "소리의 신전", color: "#FF8A5B", bg: "#2A1A16", desc: "발음기호 수련" },
] as const;

export default function MapPage() {
  const { profile } = useProfile();
  const { me } = useMe();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("forest");
  if (!profile) return null;
  const nodes: Node[] =
    tab === "forest" ? vocabSets().map((s) => ({ id: s.id, label: String(s.no), sub: s.theme, href: `/stage/${s.no}` }))
    : tab === "village" ? grammarUnits().map((u) => ({ id: u.id, label: u.id, sub: u.title, href: `/dungeon/${u.id}` }))
    : tab === "phonics" ? phonicsUnits().map((u) => ({ id: u.id, label: String(u.no), sub: u.title, href: `/phonics/${u.no}` }))
    : ipaTrials().map((t) => ({ id: t.id, label: String(t.no), sub: t.title, href: `/temple/${t.no}` }));
  const T = TABS.find((x) => x.key === tab)!;
  const ids = nodes.map((n) => n.id);
  const current = nodes.findIndex((n, i) => unlocked(profile, ids, i) && !(profile.stars[n.id] ?? 0));

  return (
    <>
      <div className="page">
        <div>
          <div className="small muted">모험 지도</div>
          <h1 className="title" style={{ fontSize: 30, color: "var(--gold)" }}>{T.name}</h1>
          <div className="row" style={{ marginTop: 12, flexWrap: "wrap", gap: 8 }}>
            {TABS.map((x) => (
              <button key={x.key} onClick={() => setTab(x.key)} style={{ padding: "7px 14px", borderRadius: 20, fontSize: 13, fontWeight: 700, background: tab === x.key ? x.color : "var(--panel2)", color: tab === x.key ? "#0E1328" : "var(--muted)" }}>{x.name}</button>
            ))}
          </div>
          <div className="small muted" style={{ marginTop: 8 }}>{T.desc} · 앞으로 바람의 산맥, 시간의 탑, 하늘 섬이 열려요</div>
        </div>

        {soundTrainingLocked(me) && (tab === "phonics" || tab === "temple") ? <Locked /> : <div style={{ position: "relative", borderRadius: 22, background: T.bg, padding: "20px 10px 30px", overflow: "hidden" }}>
          {nodes.map((n, i) => {
            const open = unlocked(profile, ids, i);
            const st = profile.stars[n.id] ?? 0;
            const x = [50, 74, 50, 26][i % 4];
            const here = i === current;
            return (
              <div key={n.id} style={{ position: "relative", height: 96 }}>
                {i < nodes.length - 1 && (
                  <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="96" aria-hidden="true">
                    <line x1={`${x}%`} y1="27" x2={`${[50, 74, 50, 26][(i + 1) % 4]}%`} y2="123" stroke={st ? T.color : "#3A4A6A"} strokeWidth="5" strokeDasharray={st ? "0" : "2 10"} strokeLinecap="round" />
                  </svg>
                )}
                <Link href={open ? n.href : "#"} aria-disabled={!open} onClick={(e) => { if (!open) e.preventDefault(); }}
                  style={{ position: "absolute", left: `${x}%`, top: 0, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, width: 130 }}>
                  <div className={here ? "pop" : ""} style={{ width: here ? 64 : 54, height: here ? 64 : 54, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 17,
                    background: st ? T.color : open ? "#1E2650" : "#151A33", color: st ? "#0E1328" : open ? T.color : "#4A5270",
                    border: here ? `4px solid var(--gold)` : `3px solid ${open ? T.color : "#2A3050"}`, boxShadow: here ? "0 0 0 6px rgba(232,184,74,.2)" : undefined }}>
                    {open ? n.label : <Icon name="lock" size={18} />}
                  </div>
                  <div style={{ fontSize: 11, padding: "2px 8px", borderRadius: 8, background: "rgba(14,19,40,.85)", color: open ? "var(--text)" : "var(--dim)", whiteSpace: "nowrap", maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis" }}>{n.sub}</div>
                  {st > 0 && <Stars n={st} size={12} />}
                </Link>
              </div>
            );
          })}
          <div className="small dim" style={{ textAlign: "center", marginTop: 10 }}>다음 지역은 곧 열려요</div>
        </div>}
      </div>
      <Nav />
    </>
  );
}

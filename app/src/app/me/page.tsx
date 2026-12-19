"use client";
// 내 정보: 별명, 효과음, 기록 지우기. 게스트 기록은 이 기기에만 저장된다.
import { useState } from "react";
import { useProfile } from "@/lib/profile";
import { getStore } from "@/store";
import { levelFromXp } from "@/engine/xp";
import { titleFor } from "@/config/settings";
import { Nav } from "@/components/Nav";
import { Icon } from "@/components/Icon";
import { InstallCard } from "@/components/InstallCard";
import { AccountCard } from "@/components/AccountCard";

export default function Me() {
  const { profile, update } = useProfile();
  const [name, setName] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  if (!profile) return null;
  const lv = levelFromXp(profile.xp);
  const cleared = Object.values(profile.stars).filter((s) => s > 0).length;
  return (
    <>
      <div className="page">
        <div>
          <div className="small muted">내 정보</div>
          <h1 className="title" style={{ fontSize: 30, color: "var(--gold)" }}>{profile.nickname}</h1>
          <div className="muted">Lv.{lv.level} {titleFor(lv.level)}</div>
        </div>
        <AccountCard />
        <InstallCard />
        <div className="grid2">
          <div className="card"><div className="small muted">총 XP</div><div style={{ fontSize: 22, fontWeight: 900 }}>{profile.xp}</div></div>
          <div className="card"><div className="small muted">클리어</div><div style={{ fontSize: 22, fontWeight: 900 }}>{cleared}곳</div></div>
          <div className="card"><div className="small muted">연속 학습</div><div style={{ fontSize: 22, fontWeight: 900, color: "var(--orange)" }}>{profile.streak.count}일</div></div>
          <div className="card"><div className="small muted">방패</div><div className="row" style={{ gap: 4 }}>{Array.from({ length: Math.max(profile.streak.shields, 0) }).map((_, i) => <Icon key={i} name="shield" color="var(--blue)" />)}<span className="small muted">{profile.streak.shields}개</span></div></div>
        </div>
        <div className="card">
          <div style={{ fontWeight: 700 }}>별명</div>
          <div className="small muted">실명 대신 별명을 써 주세요.</div>
          <div className="row" style={{ marginTop: 10 }}>
            <input className="input" style={{ fontSize: 16, textAlign: "left" }} maxLength={12} value={name ?? profile.nickname} onChange={(e) => setName(e.target.value)} />
            <button className="btn" style={{ flexShrink: 0, whiteSpace: "nowrap" }} disabled={!name?.trim() || name === profile.nickname} onClick={async () => { await update((p) => ({ ...p, nickname: name!.trim() })); setName(null); }}>저장</button>
          </div>
        </div>
        <button className="card row" onClick={() => update((p) => ({ ...p, sound: !p.sound }))}>
          <Icon name="sound" /><div className="grow" style={{ textAlign: "left" }}>효과음</div>
          <span className="chip" style={{ color: profile.sound ? "var(--green)" : "var(--dim)" }}>{profile.sound ? "켜짐" : "꺼짐"}</span>
        </button>
        <div className="card small muted" style={{ lineHeight: 1.7 }}>
          게스트 모드의 학습 기록은 <b>이 기기의 이 브라우저에만</b> 저장돼요. 가입하면 계정에도 저장돼요.
        </div>
        {!confirm ? (
          <button className="btn ghost wide" onClick={() => setConfirm(true)}>기록 모두 지우기</button>
        ) : (
          <div className="card" style={{ borderColor: "var(--red)" }}>
            <div style={{ fontWeight: 700 }}>정말 지울까요? 되돌릴 수 없어요.</div>
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn ghost grow" onClick={() => setConfirm(false)}>취소</button>
              <button className="btn grow" style={{ background: "var(--red)" }} onClick={async () => { await getStore().clear(); location.href = "/"; }}>지우기</button>
            </div>
          </div>
        )}
      </div>
      <Nav />
    </>
  );
}

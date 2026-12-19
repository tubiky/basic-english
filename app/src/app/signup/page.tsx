"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { pullFromServer } from "@/store/synced";
import { indexedDbStore } from "@/store/indexeddb";
import { Header } from "@/components/Header";

export default function Signup() {
  const [f, setF] = useState({ loginId: "", nickname: "", password: "", password2: "", classCode: "", age14: false });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const idOk = /^[a-z0-9_]{4,20}$/.test(f.loginId.toLowerCase());
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (f.password !== f.password2) return setErr("비밀번호가 서로 달라요");
    setBusy(true);
    try {
      await api("/api/auth/signup", { loginId: f.loginId, nickname: f.nickname, password: f.password, classCode: f.classCode, age14: f.age14 });
      await pullFromServer(indexedDbStore()); // 게스트로 공부한 기록을 계정에 올린다
      location.href = "/me";
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  }
  const field = { fontSize: 17, textAlign: "left" as const, marginTop: 6 };
  return (
    <div className="page full">
      <Header back="/me" sub="선생님께 학습 관리를 받고 싶을 때" title="회원가입" color="var(--gold)" />
      <form onSubmit={submit} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label className="small muted">아이디 (영어 소문자·숫자 4~20자)<input className="input" style={field} value={f.loginId} onChange={set("loginId")} autoCapitalize="off" autoComplete="username" /></label>
        {f.loginId && !idOk && <div className="small" style={{ color: "var(--orange)" }}>영어 소문자, 숫자, _ 로 4~20자</div>}
        <label className="small muted">별명 (다른 친구에게 보이는 이름, 실명 말고)<input className="input" style={field} maxLength={12} value={f.nickname} onChange={set("nickname")} /></label>
        <label className="small muted">비밀번호 (6자 이상)<input className="input" type="password" style={field} value={f.password} onChange={set("password")} autoComplete="new-password" /></label>
        <label className="small muted">비밀번호 확인<input className="input" type="password" style={field} value={f.password2} onChange={set("password2")} autoComplete="new-password" /></label>
        <label className="small muted">반 코드 (선생님이 알려 준 6자리, 없으면 비워 두기)<input className="input" style={{ ...field, textTransform: "uppercase" }} maxLength={6} value={f.classCode} onChange={set("classCode")} autoCapitalize="characters" /></label>
        <label className="row small" style={{ alignItems: "flex-start" }}>
          <input type="checkbox" checked={f.age14} onChange={set("age14")} style={{ width: 20, height: 20, marginTop: 2 }} />
          <span>만 14세 이상이에요. <span className="muted">(만 14세 미만은 가입 없이 게스트로 이용해 주세요)</span></span>
        </label>
        <div className="small dim" style={{ lineHeight: 1.6 }}>실명·전화번호는 받지 않아요. 아이디·별명·학습 기록만 저장하고, 선생님이 학습 관리를 위해 볼 수 있어요.</div>
        {err && <div className="small" style={{ color: "var(--red)" }}>{err}</div>}
        <button className="btn wide" disabled={busy || !idOk || !f.nickname.trim() || f.password.length < 6 || !f.age14}>{busy ? "가입 중…" : "가입하기"}</button>
      </form>
    </div>
  );
}

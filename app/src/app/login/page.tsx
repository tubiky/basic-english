"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { pullFromServer } from "@/store/synced";
import { indexedDbStore } from "@/store/indexeddb";
import { Header } from "@/components/Header";

export default function Login() {
  const [as, setAs] = useState<"student" | "teacher">("student");
  const [id, setId] = useState(""), [pw, setPw] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      await api("/api/auth/login", { as, id, password: pw });
      if (as === "student") { await pullFromServer(indexedDbStore()); location.href = "/me"; }
      else location.href = "/teacher";
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  }
  return (
    <div className="page full">
      <Header back="/me" sub="하루 한 걸음 기초 영어" title="로그인" color="var(--gold)" />
      <div className="row" style={{ gap: 8 }}>
        {(["student", "teacher"] as const).map((k) => (
          <button key={k} onClick={() => setAs(k)} className="grow" style={{ padding: 10, borderRadius: 12, fontWeight: 700, background: as === k ? "var(--gold)" : "var(--panel2)", color: as === k ? "#1B1030" : "var(--muted)" }}>{k === "student" ? "학생" : "선생님"}</button>
        ))}
      </div>
      <form onSubmit={submit} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label className="small muted">{as === "student" ? "아이디" : "이메일"}<input className="input" style={{ fontSize: 17, textAlign: "left", marginTop: 6 }} value={id} onChange={(e) => setId(e.target.value)} autoCapitalize="off" autoComplete="username" /></label>
        <label className="small muted">비밀번호<input className="input" type="password" style={{ fontSize: 17, textAlign: "left", marginTop: 6 }} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
        {err && <div className="small" style={{ color: "var(--red)" }}>{err}</div>}
        <button className="btn wide" disabled={busy || !id || !pw}>{busy ? "로그인 중…" : "로그인"}</button>
      </form>
      {as === "student" && <div className="small muted" style={{ textAlign: "center" }}>처음이면 <Link href="/signup" style={{ color: "var(--gold)" }}>회원가입</Link></div>}
      {as === "student" && <div className="small dim" style={{ textAlign: "center" }}>비밀번호를 잊었으면 선생님께 말해 주세요.</div>}
    </div>
  );
}

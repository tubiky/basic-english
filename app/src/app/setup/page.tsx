"use client";
// 처음 한 번: 선생님(총괄 관리자) 계정 만들기
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Header } from "@/components/Header";

export default function Setup() {
  const [state, setState] = useState<{ needed: boolean; codeRequired: boolean } | null>(null);
  const [f, setF] = useState({ email: "", name: "", password: "", setupCode: "" }), [err, setErr] = useState("");
  useEffect(() => { api<{ needed: boolean; codeRequired: boolean }>("/api/admin/setup").then(setState).catch((e) => setErr(e.message)); }, []);
  const field = { fontSize: 17, textAlign: "left" as const, marginTop: 6 };
  return (
    <div className="page full">
      <Header back="/" sub="처음 한 번만" title="선생님 계정 만들기" color="var(--gold)" />
      {state && !state.needed && <div className="card">이미 선생님 계정이 있어요. <a href="/login" style={{ color: "var(--gold)" }}>로그인</a></div>}
      {state?.needed && (
        <form className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }} onSubmit={async (e) => {
          e.preventDefault(); setErr("");
          try { await api("/api/admin/setup", f); location.href = "/teacher"; } catch (x) { setErr((x as Error).message); }
        }}>
          <label className="small muted">이메일<input className="input" style={field} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label className="small muted">이름<input className="input" style={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="small muted">비밀번호 (8자 이상)<input className="input" type="password" style={field} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
          {state.codeRequired && <label className="small muted">설치 코드<input className="input" style={field} value={f.setupCode} onChange={(e) => setF({ ...f, setupCode: e.target.value })} /></label>}
          {err && <div className="small" style={{ color: "var(--red)" }}>{err}</div>}
          <button className="btn wide" disabled={!f.email || !f.name || f.password.length < 8}>만들기</button>
        </form>
      )}
      {err && !state && <div className="card small" style={{ color: "var(--red)" }}>{err}</div>}
    </div>
  );
}

"use client";
// 교사 화면: 연구 설정, 반, 참여자(동의·집단·검사·학습량), 데이터 내려받기
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { downloadZip } from "client-zip";
import { api } from "@/lib/api";

type Probe = Record<string, { done: boolean; prod: number; perc: number }> | null;
type Row = {
  id: string; login_id: string; nickname: string; class_name: string | null; last_seen: string | null;
  code: string | null; study_group: "experimental" | "control" | null; consent_student: boolean | null; consent_guardian: boolean | null; withdrawn_at: string | null;
  sound_ms: number; total_ms: number; recordings: number; probes: Probe;
};
type Data = {
  teacher: { name: string; role: string };
  settings: { study_active: boolean; open_phase: "pre" | "post" | "delayed" | null };
  classes: { id: string; name: string; code: string; students: number }[];
  students: Row[];
  totals: { production: number; perception: number };
};
const PHASES = [["pre", "사전"], ["post", "사후"], ["delayed", "지연"]] as const;
const min = (ms: number) => Math.round(Number(ms) / 60000);

export default function Teacher() {
  const [d, setD] = useState<Data | null>(null), [err, setErr] = useState(""), [msg, setMsg] = useState(""), [cls, setCls] = useState("");
  const load = useCallback(() => api<Data>("/api/admin/overview").then(setD, (e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const act = async (url: string, body: unknown, done?: string) => { setMsg(""); try { await api(url, body); if (done) setMsg(done); await load(); } catch (e) { setMsg((e as Error).message); } };

  if (err) return <div className="page full"><div className="card">{err} <Link href="/login" style={{ color: "var(--gold)" }}>선생님 로그인</Link></div></div>;
  if (!d) return <div className="page full"><div className="muted">불러오는 중…</div></div>;
  const s = d.settings, isSuper = d.teacher.role === "super";
  const parts = d.students.filter((x) => x.code);
  const ok = parts.filter((x) => x.consent_student && x.consent_guardian && !x.withdrawn_at);

  async function zip(phase: string) {
    setMsg("녹음 목록을 불러오는 중…");
    try {
      const { files } = await api<{ files: string[] }>(`/api/admin/recordings?phase=${phase}`);
      if (!files.length) return setMsg("이 회차 녹음이 아직 없어요");
      let n = 0;
      async function* gen() {
        for (const f of files) {
          const r = await fetch(`/api/admin/file?path=${encodeURIComponent(f)}`);
          if (r.ok) { n++; setMsg(`녹음 받는 중… ${n} / ${files.length}`); yield { name: f.replace(/^probe\//, ""), input: r }; }
        }
      }
      const blob = await downloadZip(gen()).blob();
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `발음검사_녹음_${phase}.zip`; a.click();
      setMsg(`녹음 ${n}개를 내려받았어요`);
    } catch (e) { setMsg((e as Error).message); }
  }

  return (
    <div className="page full" style={{ maxWidth: 480 }}>
      <div className="row">
        <div className="grow"><div className="small muted">선생님 화면</div><h1 className="title" style={{ fontSize: 26, color: "var(--gold)" }}>{d.teacher.name} 선생님</h1></div>
        <button className="btn ghost" onClick={async () => { await api("/api/auth/logout", {}); location.href = "/"; }}>로그아웃</button>
      </div>
      {msg && <div className="card small" style={{ borderColor: "var(--blue)" }}>{msg}</div>}

      <div className="card">
        <div style={{ fontWeight: 900 }}>연구 설정</div>
        <label className="row" style={{ marginTop: 10 }}>
          <input type="checkbox" disabled={!isSuper} checked={s.study_active} onChange={(e) => act("/api/admin/settings", { studyActive: e.target.checked, openPhase: s.open_phase })} style={{ width: 20, height: 20 }} />
          <span>연구 진행 중 <span className="small muted">(켜면 통제집단은 파닉스·소리의 신전이 잠김)</span></span>
        </label>
        <div className="small muted" style={{ marginTop: 12 }}>지금 열린 검사</div>
        <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          {([[null, "닫힘"], ...PHASES] as const).map(([k, l]) => (
            <button key={String(k)} disabled={!isSuper} onClick={() => act("/api/admin/settings", { studyActive: s.study_active, openPhase: k })}
              style={{ padding: "7px 12px", borderRadius: 10, fontWeight: 700, fontSize: 13, background: s.open_phase === k ? "var(--gold)" : "var(--panel2)", color: s.open_phase === k ? "#1B1030" : "var(--muted)" }}>{l}</button>
          ))}
        </div>
        <div className="small dim" style={{ marginTop: 8 }}>검사는 동의(학생·보호자)가 확인된 참여자만 볼 수 있어요. 문항: 녹음 {d.totals.production} · 듣기 {d.totals.perception}</div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900 }}>반</div>
        {d.classes.map((c) => <div key={c.id} className="row small" style={{ marginTop: 8 }}><span className="grow">{c.name} · 학생 {c.students}명</span><span className="chip" style={{ letterSpacing: 2 }}>{c.code}</span></div>)}
        <form className="row" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); if (cls.trim()) act("/api/admin/class", { name: cls }, "반을 만들었어요. 학생들은 가입할 때 반 코드를 넣어요.").then(() => setCls("")); }}>
          <input className="input" style={{ fontSize: 15, textAlign: "left", padding: 10 }} placeholder="새 반 이름 (예: 1학년 3반)" value={cls} onChange={(e) => setCls(e.target.value)} />
          <button className="btn" style={{ flexShrink: 0 }}>만들기</button>
        </form>
      </div>

      <div className="card">
        <div className="row"><div className="grow" style={{ fontWeight: 900 }}>참여자 {parts.length}명 <span className="small muted">(분석 포함 {ok.length} · 실험 {ok.filter((x) => x.study_group === "experimental").length} · 통제 {ok.filter((x) => x.study_group === "control").length})</span></div></div>
        <button className="btn ghost wide" style={{ marginTop: 10 }} onClick={() => act("/api/admin/random-assign", {}, "집단이 없는 참여자를 반별로 무작위 배정했어요")}>집단 무작위 배정 (미배정만)</button>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
          {d.students.map((x) => (
            <div key={x.id} style={{ padding: 12, borderRadius: 12, background: "#0B1030", opacity: x.withdrawn_at ? 0.5 : 1 }}>
              <div className="row">
                <div className="grow"><b>{x.code ?? "미참여"}</b> <span className="small muted">{x.nickname} ({x.login_id}){x.class_name ? ` · ${x.class_name}` : ""}</span></div>
                {x.withdrawn_at && <span className="small" style={{ color: "var(--red)" }}>철회</span>}
                <button className="small muted" style={{ textDecoration: "underline" }} onClick={async () => {
                  if (!confirm(`${x.nickname} 학생의 비밀번호를 임시 번호로 바꿀까요?`)) return;
                  try { const r = await api<{ temp: string }>("/api/admin/reset-password", { studentId: x.id }); setMsg(`${x.nickname}(${x.login_id}) 임시 비밀번호: ${r.temp}`); } catch (e) { setMsg((e as Error).message); }
                }}>비번 초기화</button>
              </div>
              {x.code && (
                <>
                  <div className="row small" style={{ marginTop: 8, flexWrap: "wrap", gap: 12 }}>
                    <span>학생동의 {x.consent_student ? "✓" : "–"}</span>
                    <label className="row" style={{ gap: 4 }}><input type="checkbox" checked={!!x.consent_guardian} onChange={(e) => act("/api/admin/participant", { studentId: x.id, consentGuardian: e.target.checked })} />보호자 동의서 확인</label>
                    <select value={x.study_group ?? ""} onChange={(e) => act("/api/admin/participant", { studentId: x.id, group: e.target.value || null })}
                      style={{ background: "var(--panel2)", color: "var(--text)", border: 0, borderRadius: 8, padding: "4px 8px" }}>
                      <option value="">집단 없음</option><option value="experimental">실험</option><option value="control">통제</option>
                    </select>
                  </div>
                  <div className="small muted" style={{ marginTop: 6 }}>
                    검사 {PHASES.map(([k, l]) => { const p = x.probes?.[k]; return `${l} ${p ? (p.done ? "✓" : `${p.prod}+${p.perc}/${d.totals.production + d.totals.perception}`) : "–"}`; }).join(" · ")}
                    <br />발음훈련 {min(x.sound_ms)}분 · 전체 {min(x.total_ms)}분 · 연습 녹음 {x.recordings}개
                  </div>
                </>
              )}
            </div>
          ))}
          {!d.students.length && <div className="small muted">아직 가입한 학생이 없어요.</div>}
        </div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900 }}>기준 음성 채점 (AI 원어민 6명)</div>
        <div className="small muted" style={{ marginTop: 4 }}>검사 48단어를 AI 원어민 음성 6명(여 3, 남 3)이 읽은 녹음을 Azure로 채점해 엑셀로 받아요. 약 5분, 화면을 닫지 마세요.</div>
        <button className="btn ghost wide" style={{ marginTop: 10 }} onClick={async () => {
          const voices = ["af_heart", "af_bella", "af_nicole", "am_fenrir", "am_michael", "am_puck"];
          const results: unknown[] = [];
          try {
            for (const v of voices) for (let from = 0; from < 48; from += 8) {
              setMsg(`기준 음성 채점 중… ${results.length} / ${voices.length * 48}`);
              const r = await api<{ results: unknown[] }>("/api/admin/baseline/score", { voice: v, from, count: 8 });
              results.push(...r.results);
            }
            const res = await fetch("/api/admin/baseline/xlsx", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ results }) });
            if (!res.ok) throw new Error("엑셀을 만들지 못했어요");
            const a = document.createElement("a"); a.href = URL.createObjectURL(await res.blob()); a.download = "기준음성_채점결과_6명.xlsx"; a.click();
            setMsg(`기준 음성 ${results.length}개를 채점해 엑셀로 받았어요`);
          } catch (e) { setMsg((e as Error).message); }
        }}>기준 음성 채점하고 엑셀 받기</button>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900 }}>연구 데이터 내려받기</div>
        <a className="btn wide" style={{ marginTop: 10 }} href="/api/admin/export">엑셀 (검사·학습량·연습 기록)</a>
        {isSuper && <button className="btn ghost wide" style={{ marginTop: 8 }} onClick={async () => { try { const r = await api<{ scored: number; left: number }>("/api/admin/rescore", {}); setMsg(`AI 점수가 빠진 녹음 ${r.scored}개를 다시 채점했어요 (남은 것 ${r.left}개)`); } catch (e) { setMsg((e as Error).message); } }}>빠진 AI 점수 다시 채점</button>}
        <div className="small muted" style={{ marginTop: 12 }}>검사 녹음 (사람 평정용, 회차별 zip)</div>
        <div className="row" style={{ marginTop: 6 }}>{PHASES.map(([k, l]) => <button key={k} className="btn ghost grow" onClick={() => zip(k)}>{l}</button>)}</div>
      </div>
    </div>
  );
}

"use client";
// 내 정보: 계정(로그인·가입·로그아웃)과 연구 참여(동의·검사)
import { useState } from "react";
import Link from "next/link";
import { useMe, probeAvailable } from "@/lib/me";
import { api } from "@/lib/api";

const PHASE: Record<string, string> = { pre: "사전", post: "사후", delayed: "지연 사후" };

export function AccountCard() {
  const { me, refresh } = useMe();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  if (!me) return null;
  if (me.kind === "teacher") return <Link href="/teacher" className="card row"><div className="grow"><div style={{ fontWeight: 900 }}>{me.name} 선생님</div><div className="small muted">연구·학습 관리 화면으로</div></div></Link>;
  if (me.kind === "guest") return (
    <div className="card">
      <div style={{ fontWeight: 900 }}>게스트 모드</div>
      <div className="small muted" style={{ marginTop: 4, lineHeight: 1.6 }}>선생님께 학습 관리를 받거나 여러 기기에서 이어 하려면 가입하세요. 지금까지 기록도 함께 옮겨져요.</div>
      <div className="row" style={{ marginTop: 12 }}><Link href="/signup" className="btn grow">회원가입</Link><Link href="/login" className="btn ghost grow">로그인</Link></div>
    </div>
  );

  const p = me.participant;
  const phase = probeAvailable(me);
  const act = async (action: "agree" | "withdraw") => { setBusy(true); setErr(""); try { await api("/api/research/consent", { action }); await refresh(); setOpen(false); } catch (x) { setErr((x as Error).message); } setBusy(false); };
  return (
    <>
      <div className="card">
        <div className="row"><div className="grow"><div style={{ fontWeight: 900 }}>{me.nickname}</div><div className="small muted">{me.loginId}{me.className ? ` · ${me.className}` : ""}</div></div>
          <button className="btn ghost" onClick={async () => { await api("/api/auth/logout", {}); location.href = "/"; }}>로그아웃</button></div>
        <div className="small dim" style={{ marginTop: 8 }}>학습 기록이 계정에 저장돼서 다른 기기에서도 이어 할 수 있어요.</div>
      </div>

      {phase && <Link href="/probe" className="card row" style={{ borderColor: "var(--gold)" }}><div className="grow"><div style={{ fontWeight: 900, color: "var(--gold)" }}>발음 검사 ({PHASE[phase]})</div><div className="small muted">조용한 곳에서 15분쯤 걸려요</div></div><span className="btn">시작</span></Link>}

      {(!p || p.withdrawn || !p.consentStudent) ? (
        <div className="card">
          <div style={{ fontWeight: 900 }}>발음 연구 참여</div>
          <div className="small muted" style={{ marginTop: 4 }}>선생님이 안내한 연구에 참여하는 학생만 눌러 주세요.</div>
          {!open ? <button className="btn ghost wide" style={{ marginTop: 10 }} onClick={() => setOpen(true)}>안내 읽기</button> : (
            <div className="small" style={{ marginTop: 10, lineHeight: 1.8 }}>
              <p><b>무엇을 하나요?</b> 영어 발음과 듣기 검사를 세 번(시작할 때, 훈련이 끝난 뒤, 그로부터 4주 뒤) 봐요. 한 번에 15분쯤 걸려요. 그 사이 앱으로 공부한 기록(학습 시간, 문제 풀이, 발음 점수)이 연구에 쓰여요.</p>
              <p><b>녹음은?</b> 검사 때 녹음한 목소리는 발음 채점(마이크로소프트 Azure AI)과 선생님 평정을 위해 안전하게 보관하고, 정해진 보관 기간이 지나면 지워요. 연습할 때 녹음은 저장하지 않아요.</p>
              <p><b>개인정보는?</b> 연구 자료에는 이름 대신 연구용 번호(P001 같은)만 쓰여요.</p>
              <p><b>꼭 해야 하나요?</b> 아니요. 참여는 자유이고, 참여하지 않아도 성적이나 생활기록부에 아무 영향이 없어요. 언제든 그만둘 수 있어요.</p>
              <p><b>보호자 동의</b> 선생님께 보호자 동의서를 내야 검사를 볼 수 있어요.</p>
              {err && <div style={{ color: "var(--red)" }}>{err}</div>}
              <div className="row" style={{ marginTop: 8 }}>
                <button className="btn ghost grow" onClick={() => setOpen(false)}>닫기</button>
                <button className="btn grow" disabled={busy} onClick={() => act("agree")}>안내를 읽었고 참여에 동의해요</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="row"><div className="grow"><div style={{ fontWeight: 900 }}>발음 연구 참여 중</div><div className="small muted">연구용 번호 {p.code}</div></div></div>
          <div className="small" style={{ marginTop: 8, lineHeight: 1.7 }}>
            {p.consentGuardian ? <span style={{ color: "var(--green)" }}>보호자 동의 확인됨</span> : <span style={{ color: "var(--orange)" }}>선생님이 보호자 동의서를 확인하면 검사를 볼 수 있어요</span>}
            <br />검사 완료: {["pre", "post", "delayed"].map((k) => `${PHASE[k]} ${me.research.probeDone.includes(k) ? "✓" : "–"}`).join(" · ")}
          </div>
          {!open ? <button className="small muted" style={{ marginTop: 10, textDecoration: "underline" }} onClick={() => setOpen(true)}>참여 그만두기</button> : (
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn ghost grow" onClick={() => setOpen(false)}>취소</button>
              <button className="btn grow" style={{ background: "var(--red)" }} disabled={busy} onClick={() => act("withdraw")}>연구 참여 그만두기</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

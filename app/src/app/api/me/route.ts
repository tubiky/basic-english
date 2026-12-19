// 지금 로그인한 사람과 연구 참여 상태
import { sql } from "@/server/db";
import { currentStudent, currentTeacher, route } from "@/server/auth";
import { participantOf, settings } from "@/server/research";

export const dynamic = "force-dynamic";

export async function GET() {
  return route(async () => {
    const t = await currentTeacher();
    if (t) return { kind: "teacher", name: t.name, role: t.role };
    const st = await currentStudent();
    if (!st) return { kind: "guest" };
    const [cls] = st.class_id ? await sql<{ name: string }[]>`select name from classes where id = ${st.class_id}` : [];
    const p = await participantOf(st.id);
    const r = await settings();
    const done = p ? (await sql<{ phase: string }[]>`select phase from probe_sessions where student_id = ${st.id} and finished_at is not null`).map((x) => x.phase) : [];
    return {
      kind: "student", loginId: st.login_id, nickname: st.nickname, className: cls?.name ?? null,
      participant: p && { code: p.code, group: p.study_group, consentStudent: p.consent_student, consentGuardian: p.consent_guardian, withdrawn: !!p.withdrawn_at },
      research: { studyActive: r.study_active, openPhase: r.open_phase, probeDone: done },
    };
  });
}

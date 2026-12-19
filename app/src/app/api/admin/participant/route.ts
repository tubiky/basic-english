// 참여자 집단 배정, 보호자 동의(서류 확인) 표시
import { z } from "zod";
import { sql } from "@/server/db";
import { needTeacher, route, HttpError } from "@/server/auth";
import { visibleStudentIds } from "@/server/admin";

const Body = z.object({ studentId: z.string().uuid(), group: z.enum(["experimental", "control"]).nullable().optional(), consentGuardian: z.boolean().optional() });
export async function POST(req: Request) {
  return route(async () => {
    const t = await needTeacher();
    const b = Body.parse(await req.json());
    const ids = await visibleStudentIds(t);
    if (ids && !ids.includes(b.studentId)) throw new HttpError(403, "우리 반 학생이 아니에요");
    const [p] = await sql`select 1 from participants where student_id = ${b.studentId}`;
    if (!p) throw new HttpError(400, "학생이 아직 연구 참여에 동의하지 않았어요");
    if (b.group !== undefined) await sql`update participants set study_group = ${b.group} where student_id = ${b.studentId}`;
    if (b.consentGuardian !== undefined) await sql`update participants set consent_guardian = ${b.consentGuardian}, guardian_checked_at = ${b.consentGuardian ? new Date() : null} where student_id = ${b.studentId}`;
    return { ok: true };
  });
}

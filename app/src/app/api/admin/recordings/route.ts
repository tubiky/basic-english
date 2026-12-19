// 회차별 검사 녹음 파일 목록 (사람 평정용 내려받기)
import { sql } from "@/server/db";
import { needTeacher, route } from "@/server/auth";
import { visibleStudentIds } from "@/server/admin";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  return route(async () => {
    const t = await needTeacher();
    const phase = new URL(req.url).searchParams.get("phase") ?? "pre";
    const ids = await visibleStudentIds(t);
    const rows = await sql<{ audio_path: string }[]>`
      select pp.audio_path from probe_production pp join probe_sessions ps on ps.id = pp.session_id
      join participants p on p.student_id = ps.student_id
      where ps.phase = ${phase} and pp.audio_path is not null and p.consent_student and p.consent_guardian and p.withdrawn_at is null
        and ${ids === null ? sql`true` : ids.length ? sql`ps.student_id in ${sql(ids)}` : sql`false`}
      order by pp.audio_path`;
    return { files: rows.map((r) => r.audio_path) };
  });
}

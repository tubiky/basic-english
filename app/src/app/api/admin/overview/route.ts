// 교사용 연구 현황: 설정, 반, 학생·참여자별 동의·집단·검사·학습량
import { sql } from "@/server/db";
import { needTeacher, route } from "@/server/auth";
import { settings, PROBE } from "@/server/research";
import { visibleStudentIds } from "@/server/admin";

export const dynamic = "force-dynamic";
export async function GET() {
  return route(async () => {
    const t = await needTeacher();
    const ids = await visibleStudentIds(t);
    const classes = await sql<{ id: string; name: string; code: string; students: number }[]>`
      select c.id, c.name, c.code, (select count(*)::int from students s where s.class_id = c.id) as students
      from classes c where ${t.role === "super" ? sql`true` : sql`c.teacher_id = ${t.id}`} order by c.created_at`;
    const students = await sql`
      select s.id, s.login_id, s.nickname, c.name as class_name, s.created_at, s.last_seen,
        p.code, p.study_group, p.consent_student, p.consent_guardian, p.withdrawn_at,
        (select coalesce(sum(ms),0)::bigint from study_sessions x where x.student_id = s.id and x.area in ('phonics','temple')) as sound_ms,
        (select coalesce(sum(ms),0)::bigint from study_sessions x where x.student_id = s.id and x.area <> 'probe') as total_ms,
        (select count(*)::int from practice_scores x where x.student_id = s.id) as recordings,
        (select json_object_agg(ps.phase, json_build_object('done', ps.finished_at is not null,
            'prod', (select count(*) from probe_production pp where pp.session_id = ps.id),
            'perc', (select count(*) from probe_perception pc where pc.session_id = ps.id)))
         from probe_sessions ps where ps.student_id = s.id) as probes
      from students s left join classes c on c.id = s.class_id left join participants p on p.student_id = s.id
      where ${ids === null ? sql`true` : ids.length ? sql`s.id in ${sql(ids)}` : sql`false`}
      order by p.code nulls last, s.created_at`;
    return { teacher: { name: t.name, role: t.role }, settings: await settings(), classes, students, totals: { production: PROBE.production.length, perception: PROBE.perception.length } };
  });
}

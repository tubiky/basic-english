// 집단이 정해지지 않은 참여자를 실험·통제로 무작위 배정 (반별로 인원을 맞춘다)
import { randomInt } from "crypto";
import { sql } from "@/server/db";
import { needTeacher, route } from "@/server/auth";
import { visibleStudentIds } from "@/server/admin";

export async function POST() {
  return route(async () => {
    const t = await needTeacher();
    const ids = await visibleStudentIds(t);
    const rows = await sql<{ student_id: string; class_id: string | null }[]>`
      select p.student_id, s.class_id from participants p join students s on s.id = p.student_id
      where p.study_group is null and p.withdrawn_at is null and ${ids === null ? sql`true` : ids.length ? sql`p.student_id in ${sql(ids)}` : sql`false`}`;
    const byClass = new Map<string, string[]>();
    for (const r of rows) { const k = r.class_id ?? "-"; byClass.set(k, [...(byClass.get(k) ?? []), r.student_id]); }
    let n = 0;
    for (const list of byClass.values()) {
      for (let i = list.length - 1; i > 0; i--) { const j = randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
      const start = randomInt(2); // 홀수 인원일 때 남는 한 명의 집단도 무작위
      for (let i = 0; i < list.length; i++) {
        await sql`update participants set study_group = ${(i + start) % 2 === 0 ? "experimental" : "control"} where student_id = ${list[i]}`;
        n++;
      }
    }
    return { ok: true, assigned: n };
  });
}

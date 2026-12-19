// 화면별 학습 시간 기록
import { z } from "zod";
import { sql } from "@/server/db";
import { needStudent, route } from "@/server/auth";

const Body = z.object({ area: z.enum(["phonics", "temple", "stage", "dungeon", "review", "probe"]), unitId: z.string().max(20).optional(), startedAt: z.number(), ms: z.number().int().min(0).max(4 * 3600_000) });
export async function POST(req: Request) {
  return route(async () => {
    const st = await needStudent();
    const b = Body.parse(await req.json());
    if (b.ms < 3000) return { ok: true }; // 3초 미만은 무시
    await sql`insert into study_sessions (student_id, area, unit_id, started_at, ms) values (${st.id}, ${b.area}, ${b.unitId ?? null}, ${new Date(b.startedAt)}, ${b.ms})`;
    return { ok: true };
  });
}

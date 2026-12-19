// 검사 끝내기: 모든 문항을 마쳤는지 확인
import { z } from "zod";
import { sql } from "@/server/db";
import { route, HttpError } from "@/server/auth";
import { PROBE } from "@/server/research";
import { openSession } from "@/server/probe";

const Body = z.object({ sessionId: z.string().uuid() });
export async function POST(req: Request) {
  return route(async () => {
    const { session } = await openSession(Body.parse(await req.json()).sessionId);
    const [{ a }] = await sql<{ a: number }[]>`select count(*)::int as a from probe_production where session_id = ${session.id}`;
    const [{ b }] = await sql<{ b: number }[]>`select count(*)::int as b from probe_perception where session_id = ${session.id}`;
    if (a < PROBE.production.length || b < PROBE.perception.length) throw new HttpError(400, `아직 남은 문항이 있어요 (녹음 ${a}/${PROBE.production.length}, 듣기 ${b}/${PROBE.perception.length})`);
    await sql`update probe_sessions set finished_at = now() where id = ${session.id}`;
    return { ok: true };
  });
}

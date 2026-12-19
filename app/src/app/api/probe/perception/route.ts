// 듣기 검사 1문항 응답
import { z } from "zod";
import { sql } from "@/server/db";
import { route, HttpError } from "@/server/auth";
import { PROBE } from "@/server/research";
import { openSession } from "@/server/probe";

const Body = z.object({ sessionId: z.string().uuid(), itemId: z.string().max(80), response: z.string().max(40), rtMs: z.number().int().min(0).max(600_000), replays: z.number().int().min(0).max(20) });
export async function POST(req: Request) {
  return route(async () => {
    const b = Body.parse(await req.json());
    const { session } = await openSession(b.sessionId);
    const item = PROBE.perception.find((x) => x.id === b.itemId);
    if (!item || ![item.a, item.b].includes(b.response)) throw new HttpError(400, "문항이 없어요");
    await sql`insert into probe_perception (session_id, item_id, contrast, target, trained, answer, response, correct, rt_ms, replays)
      values (${session.id}, ${item.id}, ${item.contrast}, ${item.target}, ${item.trained}, ${item.answer}, ${b.response}, ${b.response === item.answer}, ${b.rtMs}, ${b.replays})
      on conflict (session_id, item_id) do nothing`;
    return { ok: true };
  });
}

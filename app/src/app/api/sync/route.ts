// 회원 학습 기록 동기화: 풀이 기록·복습 상태·프로필
import { z } from "zod";
import { sql } from "@/server/db";
import { needStudent, route } from "@/server/auth";

export const dynamic = "force-dynamic";

const Attempt = z.object({ id: z.string().max(60), cardId: z.string().max(120), itemId: z.string().max(120), skill: z.string().max(20), mode: z.string().max(20),
  correct: z.boolean(), ms: z.number().int().min(0).max(3_600_000), at: z.number(), response: z.string().max(200).optional() });
const Srs = z.object({ itemId: z.string().max(120), box: z.number().int().min(1).max(10), due: z.number(), lapses: z.number().int().min(0) });
const Body = z.object({ profile: z.record(z.string(), z.unknown()).optional(), attempts: z.array(Attempt).max(500).default([]), srs: z.array(Srs).max(500).default([]) });

export async function GET() {
  return route(async () => {
    const st = await needStudent();
    const [state] = await sql<{ profile: unknown }[]>`select profile from student_state where student_id = ${st.id}`;
    const srs = await sql<{ item_id: string; box: number; due: Date; lapses: number }[]>`select item_id, box, due, lapses from srs where student_id = ${st.id}`;
    return { profile: state?.profile ?? null, srs: srs.map((s) => ({ itemId: s.item_id, box: s.box, due: s.due.getTime(), lapses: s.lapses })) };
  });
}

export async function POST(req: Request) {
  return route(async () => {
    const st = await needStudent();
    const b = Body.parse(await req.json());
    if (b.profile) await sql`insert into student_state (student_id, profile) values (${st.id}, ${sql.json(b.profile as never)})
      on conflict (student_id) do update set profile = excluded.profile, updated_at = now()`;
    if (b.attempts.length) {
      const rows = b.attempts.map((a) => ({ id: a.id, student_id: st.id, card_id: a.cardId, item_id: a.itemId, skill: a.skill, mode: a.mode, correct: a.correct, ms: a.ms, at: new Date(a.at), response: a.response ?? null }));
      await sql`insert into attempts ${sql(rows)} on conflict (id) do nothing`;
    }
    if (b.srs.length) {
      const rows = b.srs.map((s) => ({ student_id: st.id, item_id: s.itemId, box: s.box, due: new Date(s.due), lapses: s.lapses }));
      await sql`insert into srs ${sql(rows)} on conflict (student_id, item_id) do update set box = excluded.box, due = excluded.due, lapses = excluded.lapses`;
    }
    await sql`update students set last_seen = now() where id = ${st.id}`;
    return { ok: true };
  });
}

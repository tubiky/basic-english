import { z } from "zod";
import { randomInt } from "crypto";
import { sql } from "@/server/db";
import { needTeacher, route } from "@/server/auth";

const Body = z.object({ name: z.string().trim().min(1).max(30) });
const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export async function POST(req: Request) {
  return route(async () => {
    const t = await needTeacher();
    const { name } = Body.parse(await req.json());
    for (;;) {
      const code = Array.from({ length: 6 }, () => ABC[randomInt(ABC.length)]).join("");
      const r = await sql`insert into classes (teacher_id, name, code) values (${t.id}, ${name}, ${code}) on conflict (code) do nothing returning id`;
      if (r.length) return { ok: true, code };
    }
  });
}

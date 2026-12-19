import { z } from "zod";
import { sql } from "@/server/db";
import { checkPassword, startSession, route, HttpError } from "@/server/auth";

const Body = z.object({ as: z.enum(["student", "teacher"]), id: z.string().trim().toLowerCase().max(100), password: z.string().max(64) });

export async function POST(req: Request) {
  return route(async () => {
    const b = Body.parse(await req.json());
    const [row] = b.as === "student"
      ? await sql<{ id: string; password_hash: string }[]>`select id, password_hash from students where login_id = ${b.id}`
      : await sql<{ id: string; password_hash: string }[]>`select id, password_hash from teachers where email = ${b.id}`;
    if (!row || !(await checkPassword(b.password, row.password_hash))) throw new HttpError(401, "아이디 또는 비밀번호가 맞지 않아요");
    await startSession({ kind: b.as, id: row.id });
    if (b.as === "student") await sql`update students set last_seen = now() where id = ${row.id}`;
    return { ok: true };
  });
}

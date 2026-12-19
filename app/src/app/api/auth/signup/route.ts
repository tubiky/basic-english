import { z } from "zod";
import { sql } from "@/server/db";
import { hashPassword, startSession, route, HttpError } from "@/server/auth";

const Body = z.object({
  loginId: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{4,20}$/),
  nickname: z.string().trim().min(1).max(12),
  password: z.string().min(6).max(64),
  classCode: z.string().trim().toUpperCase().max(10).optional().or(z.literal("")),
  age14: z.literal(true),
});

export async function POST(req: Request) {
  return route(async () => {
    const b = Body.parse(await req.json());
    let classId: string | null = null;
    if (b.classCode) {
      const [c] = await sql<{ id: string }[]>`select id from classes where code = ${b.classCode}`;
      if (!c) throw new HttpError(400, "반 코드를 찾을 수 없어요");
      classId = c.id;
    }
    const [dup] = await sql`select 1 from students where login_id = ${b.loginId}`;
    if (dup) throw new HttpError(409, "이미 쓰고 있는 아이디예요");
    const [st] = await sql<{ id: string }[]>`insert into students (login_id, nickname, password_hash, class_id)
      values (${b.loginId}, ${b.nickname}, ${await hashPassword(b.password)}, ${classId}) returning id`;
    await startSession({ kind: "student", id: st.id });
    return { ok: true };
  });
}

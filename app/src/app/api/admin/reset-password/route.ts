// 학생 비밀번호를 임시 번호로 바꾼다 (선생님이 학생에게 알려 줌)
import { z } from "zod";
import { randomInt } from "crypto";
import { sql } from "@/server/db";
import { needTeacher, hashPassword, route, HttpError } from "@/server/auth";
import { visibleStudentIds } from "@/server/admin";

const Body = z.object({ studentId: z.string().uuid() });
export async function POST(req: Request) {
  return route(async () => {
    const t = await needTeacher();
    const { studentId } = Body.parse(await req.json());
    const ids = await visibleStudentIds(t);
    if (ids && !ids.includes(studentId)) throw new HttpError(403, "우리 반 학생이 아니에요");
    const temp = String(randomInt(100000, 1000000));
    await sql`update students set password_hash = ${await hashPassword(temp)} where id = ${studentId}`;
    return { ok: true, temp };
  });
}

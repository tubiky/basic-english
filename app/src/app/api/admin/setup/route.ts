// 첫 교사 계정(총괄 관리자) 만들기. 교사가 한 명도 없을 때만 된다. SETUP_CODE 환경 변수가 있으면 그 코드도 맞아야 한다.
import { z } from "zod";
import { sql } from "@/server/db";
import { hashPassword, startSession, route, HttpError } from "@/server/auth";

const Body = z.object({ email: z.string().trim().toLowerCase().email().max(100), name: z.string().trim().min(1).max(30), password: z.string().min(8).max(64), setupCode: z.string().max(100).optional() });
export async function GET() { return route(async () => { const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from teachers`; return { needed: n === 0, codeRequired: !!process.env.SETUP_CODE }; }); }
export async function POST(req: Request) {
  return route(async () => {
    const b = Body.parse(await req.json());
    if (process.env.SETUP_CODE && b.setupCode !== process.env.SETUP_CODE) throw new HttpError(403, "설치 코드가 맞지 않아요");
    const id = await sql.begin(async (tx) => {
      await tx`lock table teachers in share row exclusive mode`;
      const [{ n }] = await tx<{ n: number }[]>`select count(*)::int as n from teachers`;
      if (n > 0) throw new HttpError(409, "이미 교사 계정이 있어요");
      const [t] = await tx<{ id: string }[]>`insert into teachers (email, name, password_hash, role) values (${b.email}, ${b.name}, ${await hashPassword(b.password)}, 'super') returning id`;
      return t.id;
    });
    await startSession({ kind: "teacher", id });
    return { ok: true };
  });
}

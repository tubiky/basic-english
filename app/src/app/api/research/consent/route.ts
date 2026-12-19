// 학생 본인의 연구 참여 동의·철회. 동의하면 연구용 번호(P001 …)를 받는다. 보호자 동의는 교사가 서류 확인 후 표시.
import { z } from "zod";
import { sql } from "@/server/db";
import { needStudent, route } from "@/server/auth";

const Body = z.object({ action: z.enum(["agree", "withdraw"]) });
export async function POST(req: Request) {
  return route(async () => {
    const st = await needStudent();
    const { action } = Body.parse(await req.json());
    if (action === "withdraw") {
      await sql`update participants set withdrawn_at = now() where student_id = ${st.id}`;
      return { ok: true };
    }
    await sql.begin(async (tx) => {
      await tx`lock table participants in share row exclusive mode`;
      const [ex] = await tx`select 1 from participants where student_id = ${st.id}`;
      if (ex) { await tx`update participants set consent_student = true, consented_at = now(), withdrawn_at = null where student_id = ${st.id}`; return; }
      const [{ n }] = await tx<{ n: number }[]>`select count(*)::int as n from participants`;
      await tx`insert into participants (student_id, code, consent_student, consented_at) values (${st.id}, ${"P" + String(n + 1).padStart(3, "0")}, true, now())`;
    });
    return { ok: true };
  });
}

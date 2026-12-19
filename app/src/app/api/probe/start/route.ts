// 검사 시작(또는 이어서 하기): 이미 끝낸 문항 목록을 함께 돌려준다
import { z } from "zod";
import { sql } from "@/server/db";
import { needStudent, route, HttpError } from "@/server/auth";
import { canCollect, participantOf, settings, PROBE } from "@/server/research";

const Body = z.object({ phase: z.enum(["pre", "post", "delayed"]) });
export async function POST(req: Request) {
  return route(async () => {
    const st = await needStudent();
    const { phase } = Body.parse(await req.json());
    if (!canCollect(await participantOf(st.id))) throw new HttpError(403, "연구 참여 동의(학생·보호자)가 확인된 뒤에 검사를 볼 수 있어요");
    if ((await settings()).open_phase !== phase) throw new HttpError(403, "지금은 이 검사 기간이 아니에요");
    const ua = (req.headers.get("user-agent") ?? "").slice(0, 300);
    const [s] = await sql<{ id: string; finished_at: Date | null }[]>`
      insert into probe_sessions (student_id, phase, probe_version, user_agent) values (${st.id}, ${phase}, ${PROBE.version}, ${ua})
      on conflict (student_id, phase) do update set user_agent = excluded.user_agent returning id, finished_at`;
    if (s.finished_at) throw new HttpError(409, "이미 끝낸 검사예요");
    const prod = await sql<{ item_id: string }[]>`select item_id from probe_production where session_id = ${s.id}`;
    const perc = await sql<{ item_id: string }[]>`select item_id from probe_perception where session_id = ${s.id}`;
    return { sessionId: s.id, doneProduction: prod.map((x) => x.item_id), donePerception: perc.map((x) => x.item_id) };
  });
}

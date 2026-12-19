import { z } from "zod";
import { sql } from "@/server/db";
import { needTeacher, route, HttpError } from "@/server/auth";

const Body = z.object({ studyActive: z.boolean(), openPhase: z.enum(["pre", "post", "delayed"]).nullable() });
export async function POST(req: Request) {
  return route(async () => {
    const t = await needTeacher();
    if (t.role !== "super") throw new HttpError(403, "총괄 관리자만 바꿀 수 있어요");
    const b = Body.parse(await req.json());
    await sql`update research_settings set study_active = ${b.studyActive}, open_phase = ${b.openPhase}, updated_at = now() where id = 1`;
    return { ok: true };
  });
}

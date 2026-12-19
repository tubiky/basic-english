// 검사 녹음 중 AI 점수가 비어 있는 것(채점 실패)을 보관된 녹음으로 다시 채점한다. 한 번에 최대 40개.
import { sql } from "@/server/db";
import { needTeacher, route, HttpError } from "@/server/auth";
import { readFile } from "@/server/storage";
import { assess, azureReady, targetScore } from "@/server/azure";

export const maxDuration = 60;
export async function POST() {
  return route(async () => {
    const t = await needTeacher();
    if (t.role !== "super") throw new HttpError(403, "총괄 관리자만 할 수 있어요");
    if (!azureReady()) throw new HttpError(503, "Azure 설정이 없어요");
    const rows = await sql<{ session_id: string; item_id: string; word: string; target: string; audio_path: string }[]>`
      select session_id, item_id, word, target, audio_path from probe_production where accuracy is null and audio_path is not null limit 40`;
    let n = 0;
    for (const r of rows) {
      const f = await readFile(r.audio_path);
      if (!f) continue;
      try {
        const s = await assess(f.data.buffer.slice(f.data.byteOffset, f.data.byteOffset + f.data.byteLength) as ArrayBuffer, r.word);
        await sql`update probe_production set accuracy = ${s.accuracy}, target_score = ${targetScore(s.phonemes, r.target)}, phonemes = ${sql.json(s.phonemes)}, raw = ${s.raw ? sql.json(s.raw as never) : null}
          where session_id = ${r.session_id} and item_id = ${r.item_id}`;
        n++;
      } catch (e) { console.error("rescore", e); }
    }
    const [{ left }] = await sql<{ left: number }[]>`select count(*)::int as left from probe_production where accuracy is null and audio_path is not null`;
    return { ok: true, scored: n, left };
  });
}

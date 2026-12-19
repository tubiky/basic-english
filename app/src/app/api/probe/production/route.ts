// 검사 녹음 1개: 녹음 파일 보관(사람 평정용) + AI 채점. 채점이 실패해도 녹음은 남긴다.
import { sql } from "@/server/db";
import { route, HttpError } from "@/server/auth";
import { saveFile } from "@/server/storage";
import { assess, azureReady, checkWav, targetScore, type Score } from "@/server/azure";
import { PROBE } from "@/server/research";
import { openSession } from "@/server/probe";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  return route(async () => {
    const form = await req.formData();
    const { session, code } = await openSession(String(form.get("sessionId") ?? ""));
    const item = PROBE.production.find((x) => x.id === form.get("itemId"));
    if (!item) throw new HttpError(400, "문항이 없어요");
    const audio = form.get("audio");
    if (!(audio instanceof Blob)) throw new HttpError(400, "녹음이 없어요");
    const buf = await audio.arrayBuffer();
    if (!checkWav(buf)) throw new HttpError(400, "녹음 형식이 맞지 않아요");
    const path = `probe/${session.phase}/${code}/${item.id.replace("θ", "th").replace("ð", "dh")}.wav`; // 저장소 파일 이름은 영어로
    await saveFile(path, Buffer.from(buf), "audio/wav");
    let s: Score | null = null;
    if (azureReady()) { try { s = await assess(buf, item.word); } catch (e) { console.error("azure", e); } }
    await sql`insert into probe_production (session_id, item_id, word, target, trained, accuracy, target_score, phonemes, raw, audio_path)
      values (${session.id}, ${item.id}, ${item.word}, ${item.target}, ${item.trained}, ${s?.accuracy ?? null}, ${s ? targetScore(s.phonemes, item.target) : null},
        ${s ? sql.json(s.phonemes) : null}, ${s?.raw ? sql.json(s.raw as never) : null}, ${path})
      on conflict (session_id, item_id) do update set accuracy = excluded.accuracy, target_score = excluded.target_score, phonemes = excluded.phonemes,
        raw = excluded.raw, audio_path = excluded.audio_path, recorded_at = now()`;
    return { ok: true, scored: !!s };
  });
}

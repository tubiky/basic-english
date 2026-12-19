// 연습 중 AI 발음 채점. 녹음은 저장하지 않는다. 연구 참여자(동의 완료)는 점수만 기록한다.
import { assess, azureReady, checkWav, targetScore } from "@/server/azure";
import { currentStudent, route, HttpError } from "@/server/auth";
import { sql } from "@/server/db";
import { canCollect, participantOf } from "@/server/research";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return route(async () => {
    if (!azureReady()) throw new HttpError(503, "not configured");
    const form = await req.formData();
    const audio = form.get("audio"), word = String(form.get("word") ?? "").trim(), target = String(form.get("target") ?? "").replace(/[[\]]/g, "") || null;
    if (!(audio instanceof Blob)) throw new HttpError(400, "bad audio");
    const buf = await audio.arrayBuffer();
    if (!checkWav(buf)) throw new HttpError(400, "bad audio");
    if (!/^[A-Za-z' -]{1,40}$/.test(word)) throw new HttpError(400, "bad word");
    const s = await assess(buf, word);
    const st = await currentStudent().catch(() => null);
    if (st && canCollect(await participantOf(st.id))) {
      await sql`insert into practice_scores (student_id, word, target, accuracy, target_score, phonemes)
        values (${st.id}, ${word}, ${target}, ${s.accuracy}, ${targetScore(s.phonemes, target)}, ${sql.json(s.phonemes)})`;
    }
    return { accuracy: s.accuracy, error: s.error, phonemes: s.phonemes };
  });
}

// 기준 음성 채점: 한 번에 한 화자의 문항 몇 개씩 (시간 제한 때문에 나눠서 부른다)
import { z } from "zod";
import { needTeacher, route, HttpError } from "@/server/auth";
import { assess, azureReady, targetScore } from "@/server/azure";
import { BASELINE_ITEMS, BASELINE_VOICES } from "@/server/baseline";

export const maxDuration = 60;
const Body = z.object({ voice: z.string(), from: z.number().int().min(0), count: z.number().int().min(1).max(12) });

export async function POST(req: Request) {
  return route(async () => {
    await needTeacher();
    if (!azureReady()) throw new HttpError(503, "Azure 설정이 없어요");
    const b = Body.parse(await req.json());
    if (!BASELINE_VOICES.some((v) => v.id === b.voice)) throw new HttpError(400, "화자가 없어요");
    const origin = new URL(req.url).origin;
    const out = [];
    for (const it of BASELINE_ITEMS.slice(b.from, b.from + b.count)) {
      const r = await fetch(`${origin}/baseline/${b.voice}/${it.file}`);
      if (!r.ok) { out.push({ voice: b.voice, no: it.no, error: "file " + r.status }); continue; }
      try {
        const s = await assess(await r.arrayBuffer(), it.word);
        out.push({ voice: b.voice, no: it.no, accuracy: s.accuracy, target: targetScore(s.phonemes, it.target), phonemes: s.phonemes, error: s.error });
      } catch (e) { out.push({ voice: b.voice, no: it.no, error: String(e) }); }
    }
    return { results: out, total: BASELINE_ITEMS.length };
  });
}

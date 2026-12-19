// 녹음 파일 하나 (교사만)
import { needTeacher, route, HttpError } from "@/server/auth";
import { readFile } from "@/server/storage";

export async function GET(req: Request) {
  try {
    await needTeacher();
    const p = new URL(req.url).searchParams.get("path") ?? "";
    if (!/^probe\/(pre|post|delayed)\/P\d{3,}\/[\w.-]+\.wav$/.test(p)) throw new HttpError(400, "잘못된 경로");
    const f = await readFile(p);
    if (!f) throw new HttpError(404, "파일이 없어요");
    return new Response(new Uint8Array(f.data), { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" } });
  } catch (e) { return route(async () => { throw e; }); }
}

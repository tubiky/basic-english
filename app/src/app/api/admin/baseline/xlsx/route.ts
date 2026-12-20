// 기준 음성 채점 결과 → 엑셀
import { z } from "zod";
import { needTeacher, route } from "@/server/auth";
import { buildXlsx, xlsxResponse } from "@/server/xlsx";
import { BASELINE_ITEMS, BASELINE_VOICES } from "@/server/baseline";

const R = z.object({ voice: z.string(), no: z.number(), accuracy: z.number().optional(), target: z.number().nullable().optional(), phonemes: z.array(z.object({ ipa: z.string(), score: z.number() })).optional(), error: z.string().nullable().optional() });
const Body = z.object({ results: z.array(R).max(400) });
const r1 = (x: number | null | undefined) => (x === null || x === undefined ? null : Math.round(x * 10) / 10);
const stats = (xs: (number | null | undefined)[]) => {
  const v = xs.filter((x): x is number => typeof x === "number");
  if (!v.length) return [null, null, null, null];
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1));
  return [r1(m), r1(sd), r1(Math.min(...v)), r1(Math.max(...v))];
};

export async function POST(req: Request) {
  try {
    await needTeacher();
    const { results } = Body.parse(await req.json());
    const V = new Map<string, (typeof BASELINE_VOICES)[number]>(BASELINE_VOICES.map((v) => [v.id, v]));
    const I = new Map(BASELINE_ITEMS.map((i) => [i.no, i]));
    const rows = results.map((r) => ({ ...r, v: V.get(r.voice), i: I.get(r.no)! })).filter((r) => r.v && r.i);
    const phonemes = [...new Set(BASELINE_ITEMS.map((i) => i.target))];
    const buf = await buildXlsx([
      { sheet: "안내", header: ["항목", "설명"], widths: [18, 100], rows: [
        ["목적", "학생 검사 점수를 해석할 기준선: 원어민 발음(AI 합성 음성)이 Azure 발음 평가에서 받는 점수"],
        ["화자", "Kokoro AI 음성 합성 미국 영어 6명 (여 3: heart·bella·nicole / 남 3: fenrir·michael·puck). 실제 사람 원어민 녹음이 아님에 유의"],
        ["검사 문항", "학생 발음 검사와 같은 48단어, 같은 순서 (목표 음소 12개 × 4단어)"],
        ["점수", "목표음소점수 = 해당 음소 정확도(0~100), 단어정확도 = 단어 전체 정확도(0~100)"],
        ["화자 주의", "남성 2(michael)는 학생 듣기 검사 음성과 같은 화자. 듣기 연습 음성은 heart·bella·fenrir·puck"],
      ] },
      { sheet: "음소별 요약", header: ["목표음소", "목표점수 평균", "SD", "최소", "최대", "단어정확도 평균", "SD", "최소", "최대", "자료 수"], rows: phonemes.map((p) => {
        const rs = rows.filter((r) => r.i.target === p);
        return [p, ...stats(rs.map((r) => r.target)), ...stats(rs.map((r) => r.accuracy)), rs.length];
      }) },
      { sheet: "단어별 요약", header: ["번호", "단어", "목표음소", "연습여부", "목표점수 평균", "최소", "최대", "단어정확도 평균", ...BASELINE_VOICES.map((v) => `목표점수_${v.id}`)], widths: [6, 10, 8, 8, 12, 8, 8, 12, ...BASELINE_VOICES.map(() => 14)], rows: BASELINE_ITEMS.map((i) => {
        const rs = rows.filter((r) => r.no === i.no); const t = stats(rs.map((r) => r.target)); const a = stats(rs.map((r) => r.accuracy));
        return [i.no, i.word, i.target, i.trained ? 1 : 0, t[0], t[2], t[3], a[0], ...BASELINE_VOICES.map((v) => r1(rs.find((r) => r.voice === v.id)?.target))];
      }) },
      { sheet: "화자별 요약", header: ["화자", "성별", "목표점수 평균", "SD", "최소", "최대", "단어정확도 평균", "SD"], rows: BASELINE_VOICES.map((v) => {
        const rs = rows.filter((r) => r.voice === v.id); const t = stats(rs.map((r) => r.target)); const a = stats(rs.map((r) => r.accuracy));
        return [v.label, v.gender, ...t, a[0], a[1]];
      }) },
      { sheet: "전체 자료", header: ["화자", "성별", "번호", "단어", "목표음소", "연습여부", "목표음소점수", "단어정확도", "음소별점수", "오류"], widths: [16, 6, 6, 10, 8, 8, 12, 10, 40, 14],
        rows: rows.map((r) => [r.v!.label, r.v!.gender, r.no, r.i.word, r.i.target, r.i.trained ? 1 : 0, r1(r.target), r1(r.accuracy), (r.phonemes ?? []).map((p) => `${p.ipa}:${Math.round(p.score)}`).join(" "), r.error ?? null]) },
    ]);
    return xlsxResponse(buf, "기준음성_채점결과_6명.xlsx");
  } catch (e) { return route(async () => { throw e; }); }
}

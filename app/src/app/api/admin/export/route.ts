// 연구 데이터 엑셀 (통계 분석용). 학생·보호자 동의가 모두 확인되고 철회하지 않은 참여자만 연구 자료에 넣는다.
import { sql } from "@/server/db";
import { needTeacher, route } from "@/server/auth";
import { buildXlsx, xlsxResponse } from "@/server/xlsx";
import { visibleStudentIds, PHASES, PHASE_KO, GROUP_KO } from "@/server/admin";
import { PROBE } from "@/server/research";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const kst = (d: Date | null) => (d ? new Date(d.getTime() + 9 * 3600_000).toISOString().replace("T", " ").slice(0, 19) : null);
const r1 = (x: number | null) => (x === null || Number.isNaN(x) ? null : Math.round(x * 10) / 10);
const mean = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

export async function GET() {
  try {
    const t = await needTeacher();
    const ids = await visibleStudentIds(t);
    const scope = ids === null ? sql`true` : ids.length ? sql`s.id in ${sql(ids)}` : sql`false`;
    const people = await sql<{ id: string; code: string; study_group: string | null; class_name: string | null; consent_student: boolean; consent_guardian: boolean; withdrawn_at: Date | null; created_at: Date; ok: boolean }[]>`
      select s.id, p.code, p.study_group, c.name as class_name, p.consent_student, p.consent_guardian, p.withdrawn_at, p.created_at,
        (p.consent_student and p.consent_guardian and p.withdrawn_at is null) as ok
      from participants p join students s on s.id = p.student_id left join classes c on c.id = s.class_id where ${scope} order by p.code`;
    const okIds = people.filter((p) => p.ok).map((p) => p.id);
    const code = new Map(people.map((p) => [p.id, p]));
    const inOk = okIds.length ? sql`in ${sql(okIds)}` : sql`in (null)`;

    const time = await sql<{ student_id: string; area: string; unit_id: string | null; started_at: Date; ms: number }[]>`select student_id, area, unit_id, started_at, ms from study_sessions where student_id ${inOk} order by started_at`;
    const prod = await sql<{ student_id: string; phase: string; item_id: string; word: string; target: string; trained: boolean; accuracy: number | null; target_score: number | null; phonemes: { ipa: string; score: number }[] | null; recorded_at: Date; audio_path: string }[]>`
      select ps.student_id, ps.phase, pp.* from probe_production pp join probe_sessions ps on ps.id = pp.session_id where ps.student_id ${inOk} order by ps.student_id, ps.phase, pp.item_id`;
    const perc = await sql<{ student_id: string; phase: string; item_id: string; contrast: string; target: string; trained: boolean; answer: string; response: string; correct: boolean; rt_ms: number; replays: number; at: Date }[]>`
      select ps.student_id, ps.phase, pc.* from probe_perception pc join probe_sessions ps on ps.id = pc.session_id where ps.student_id ${inOk} order by ps.student_id, ps.phase, pc.item_id`;
    const sessions = await sql<{ student_id: string; phase: string; started_at: Date; finished_at: Date | null }[]>`select student_id, phase, started_at, finished_at from probe_sessions where student_id ${inOk}`;
    const practice = await sql<{ student_id: string; word: string; target: string | null; accuracy: number; target_score: number | null; at: Date }[]>`select student_id, word, target, accuracy, target_score, at from practice_scores where student_id ${inOk} order by at`;
    const soundAttempts = await sql<{ student_id: string; card_id: string; skill: string; correct: boolean; ms: number; at: Date }[]>`
      select student_id, card_id, skill, correct, ms, at from attempts where student_id ${inOk} and (card_id like 'pair:%' or card_id like 'letter:%' or card_id like 'homo:%' or card_id like 'stress:%') order by at`;

    const C = (id: string) => code.get(id)!;
    const minutes = (id: string, areas?: string[]) => r1(time.filter((x) => x.student_id === id && (areas ? areas.includes(x.area) : x.area !== "probe")).reduce((a, b) => a + b.ms, 0) / 60000);
    const phonemes = [...new Set(PROBE.production.map((x) => x.target))];
    const contrasts = [...new Set(PROBE.perception.map((x) => x.contrast))];

    // 회차 요약 (넓은 형식: 한 줄 = 참여자 × 회차)
    const summary: (string | number | null)[][] = [];
    for (const p of people.filter((x) => x.ok)) for (const ph of PHASES) {
      const pr = prod.filter((x) => x.student_id === p.id && x.phase === ph), pe = perc.filter((x) => x.student_id === p.id && x.phase === ph);
      const ses = sessions.find((x) => x.student_id === p.id && x.phase === ph);
      if (!ses) continue;
      const acc = (rows: typeof pe) => (rows.length ? (rows.filter((x) => x.correct).length / rows.length) * 100 : null);
      summary.push([p.code, p.study_group ? GROUP_KO[p.study_group] : null, PHASE_KO[ph], ses.finished_at ? 1 : 0, kst(ses.started_at),
        r1(mean(pr.map((x) => x.target_score))), r1(mean(pr.filter((x) => x.trained).map((x) => x.target_score))), r1(mean(pr.filter((x) => !x.trained).map((x) => x.target_score))), r1(mean(pr.map((x) => x.accuracy))),
        r1(acc(pe)), r1(acc(pe.filter((x) => x.trained))), r1(acc(pe.filter((x) => !x.trained))), r1(mean(pe.map((x) => x.rt_ms))),
        ...phonemes.map((f) => r1(mean(pr.filter((x) => x.target === f).map((x) => x.target_score)))),
        ...contrasts.map((c) => r1(acc(pe.filter((x) => x.contrast === c)))),
        minutes(p.id, ["phonics", "temple"]), minutes(p.id)]);
    }

    const buf = await buildXlsx([
      { sheet: "안내", header: ["항목", "설명"], widths: [22, 90], rows: [
        ["대상", "학생 동의 + 보호자 동의(서류 확인)가 모두 있고 철회하지 않은 참여자만 연구 자료에 넣음. '참여자' 시트에는 전원 표시"],
        ["검사", `산출(녹음) ${PROBE.production.length}문항: 목표 음소 ${phonemes.length}개 × 4단어(연습 2·비연습 2). 지각(듣기) ${PROBE.perception.length}문항: 대립 ${contrasts.length}쌍 × 6시행, 연습과 다른 화자 음성. 문항 순서는 모든 회차 동일 (검사판 ${PROBE.version})`],
        ["목표음소점수", "Azure 발음 평가의 해당 음소 정확도(0~100). 한 단어에 목표 음소가 두 번 이상이면 낮은 값"],
        ["단어정확도", "Azure 발음 평가의 단어 전체 정확도(0~100)"],
        ["연습여부", "1 = 앱 파닉스에서 연습하는 단어, 0 = 연습하지 않는 단어(일반화 확인용)"],
        ["학습시간", "화면에 머문 시간(분). 발음훈련 = 파닉스 + 소리의 신전, 전체학습 = 검사 시간 제외"],
        ["녹음 파일", "probe/<회차>/<연구번호>/<문항>.wav — 교사 화면에서 회차별로 내려받기 (사람 평정용)"],
      ] },
      { sheet: "참여자", header: ["연구번호", "집단", "반", "학생동의", "보호자동의", "철회", "분석포함", "동의일", "발음훈련(분)", "전체학습(분)", "연습녹음수"], rows: people.map((p) => [
        p.code, p.study_group ? GROUP_KO[p.study_group] : null, p.class_name, p.consent_student ? 1 : 0, p.consent_guardian ? 1 : 0, p.withdrawn_at ? 1 : 0, p.ok ? 1 : 0, kst(p.created_at),
        p.ok ? minutes(p.id, ["phonics", "temple"]) : null, p.ok ? minutes(p.id) : null, p.ok ? practice.filter((x) => x.student_id === p.id).length : null]) },
      { sheet: "회차요약", widths: [9, 6, 8, 6, 18, ...Array(8).fill(11), ...phonemes.map(() => 8), ...contrasts.map(() => 8), 10, 10],
        header: ["연구번호", "집단", "회차", "완료", "시작", "산출_목표음소", "산출_연습", "산출_비연습", "산출_단어정확도", "지각_정답률", "지각_연습", "지각_비연습", "지각_반응ms",
          ...phonemes.map((f) => `산출_${f}`), ...contrasts.map((c) => `지각_${c}`), "발음훈련(분)", "전체학습(분)"], rows: summary },
      { sheet: "산출", header: ["연구번호", "집단", "회차", "문항", "단어", "목표음소", "연습여부", "목표음소점수", "단어정확도", "음소별점수", "녹음일시", "녹음파일"], widths: [9, 6, 8, 16, 10, 8, 8, 11, 10, 36, 18, 40],
        rows: prod.map((x) => [C(x.student_id).code, GROUP_KO[C(x.student_id).study_group ?? ""] ?? null, PHASE_KO[x.phase], x.item_id, x.word, x.target, x.trained ? 1 : 0, r1(x.target_score), r1(x.accuracy),
          (x.phonemes ?? []).map((q) => `${q.ipa}:${Math.round(q.score)}`).join(" "), kst(x.recorded_at), x.audio_path]) },
      { sheet: "지각", header: ["연구번호", "집단", "회차", "문항", "대립", "목표음소", "연습여부", "정답", "응답", "정오", "반응ms", "다시듣기", "일시"], widths: [9, 6, 8, 28, 7, 8, 8, 9, 9, 6, 9, 8, 18],
        rows: perc.map((x) => [C(x.student_id).code, GROUP_KO[C(x.student_id).study_group ?? ""] ?? null, PHASE_KO[x.phase], x.item_id, x.contrast, x.target, x.trained ? 1 : 0, x.answer, x.response, x.correct ? 1 : 0, x.rt_ms, x.replays, kst(x.at)]) },
      { sheet: "학습시간", header: ["연구번호", "영역", "단원", "시작", "분"], rows: time.map((x) => [C(x.student_id).code, x.area, x.unit_id, kst(x.started_at), r1(x.ms / 60000)]) },
      { sheet: "연습녹음점수", header: ["연구번호", "일시", "단어", "목표음소", "목표음소점수", "단어정확도"], rows: practice.map((x) => [C(x.student_id).code, kst(x.at), x.word, x.target, r1(x.target_score), r1(x.accuracy)]) },
      { sheet: "소리연습풀이", header: ["연구번호", "일시", "문제", "유형", "정오", "ms"], widths: [9, 18, 40, 10, 6, 8], rows: soundAttempts.map((x) => [C(x.student_id).code, kst(x.at), x.card_id, x.skill, x.correct ? 1 : 0, x.ms]) },
    ]);
    return xlsxResponse(buf, `발음연구_데이터_${kst(new Date())!.slice(0, 10)}.xlsx`);
  } catch (e) {
    return route(async () => { throw e; });
  }
}

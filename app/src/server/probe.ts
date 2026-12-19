import "server-only";
import { sql } from "./db";
import { HttpError, needStudent } from "./auth";
import { canCollect, participantOf, settings, type Phase } from "./research";

/** 검사를 볼 수 있는 학생인지 확인하고 진행 중인 회차를 돌려준다 */
export async function openSession(sessionId: string) {
  const st = await needStudent();
  const [s] = await sql<{ id: string; phase: Phase; finished_at: Date | null }[]>`select id, phase, finished_at from probe_sessions where id = ${sessionId} and student_id = ${st.id}`;
  if (!s) throw new HttpError(404, "검사를 찾을 수 없어요");
  if (s.finished_at) throw new HttpError(409, "이미 끝난 검사예요");
  const p = await participantOf(st.id);
  if (!canCollect(p)) throw new HttpError(403, "연구 참여 동의가 필요해요");
  const r = await settings();
  if (r.open_phase !== s.phase) throw new HttpError(403, "지금은 검사 기간이 아니에요");
  return { st, session: s, code: p!.code };
}

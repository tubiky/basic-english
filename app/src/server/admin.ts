import "server-only";
import { sql } from "./db";
import type { Teacher } from "./auth";

/** 교사가 볼 수 있는 학생 id 조건: 총괄 관리자는 전체, 일반 교사는 자기 반 학생 */
export async function visibleStudentIds(t: Teacher): Promise<string[] | null> {
  if (t.role === "super") return null;
  const rows = await sql<{ id: string }[]>`select s.id from students s join classes c on c.id = s.class_id where c.teacher_id = ${t.id}`;
  return rows.map((r) => r.id);
}
export const PHASES = ["pre", "post", "delayed"] as const;
export const PHASE_KO: Record<string, string> = { pre: "사전", post: "사후", delayed: "지연 사후" };
export const GROUP_KO: Record<string, string> = { experimental: "실험", control: "통제" };

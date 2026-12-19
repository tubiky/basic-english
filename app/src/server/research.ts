import "server-only";
import { sql } from "./db";
import probe from "@/content/packs/probe.json";

export type Phase = "pre" | "post" | "delayed";
export const PROBE = probe as {
  version: number;
  production: { id: string; word: string; ipa: string; target: string; trained: boolean }[];
  perception: { id: string; contrast: string; a: string; a_ipa: string; b: string; b_ipa: string; answer: string; target: string; trained: boolean }[];
};

export async function settings() {
  const [s] = await sql<{ study_active: boolean; open_phase: Phase | null }[]>`select study_active, open_phase from research_settings where id = 1`;
  return s ?? { study_active: false, open_phase: null };
}

export async function participantOf(studentId: string) {
  const [p] = await sql<{ code: string; study_group: "experimental" | "control" | null; consent_student: boolean; consent_guardian: boolean; withdrawn_at: Date | null }[]>`
    select code, study_group, consent_student, consent_guardian, withdrawn_at from participants where student_id = ${studentId}`;
  return p ?? null;
}

/** 연구 데이터 수집 가능: 학생·보호자 동의 + 철회 안 함 */
export const canCollect = (p: Awaited<ReturnType<typeof participantOf>>) => !!p && p.consent_student && p.consent_guardian && !p.withdrawn_at;

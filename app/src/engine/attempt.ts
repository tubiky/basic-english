// 풀이 기록: 한 문제를 풀 때마다 한 줄. 복습·XP·통계·교사 화면이 모두 이것을 읽는다 (설계서 6.1 원칙 4).
import type { Skill } from "./card";

export type Mode = "stage" | "boss" | "review" | "dungeon" | "trial" | "battle" | "diagnostic";

export type Attempt = {
  id: string;
  cardId: string;
  itemId: string;
  skill: Skill;
  mode: Mode;
  correct: boolean;
  ms: number;          // 푸는 데 걸린 시간
  at: number;          // 언제 (epoch ms)
  response?: string;
};

let counter = 0;
export function newAttemptId(now = Date.now()): string {
  return `${now.toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

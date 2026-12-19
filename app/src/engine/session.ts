// 학습 한 판: 카드를 풀고 → 기록 → 복습 상태 → XP 를 한곳에서 처리한다.
// 어떤 게임이든 이 함수로 답을 넘기면 된다.
import type { QuestionCard } from "./card";
import { grade } from "./card";
import { newAttemptId, type Attempt, type Mode } from "./attempt";
import { nextSrs } from "./srs";
import { xpForAnswer } from "./xp";
import type { Store } from "@/store/types";

export type AnswerResult = { correct: boolean; xp: number; combo: number };

export function createSession(store: Store, mode: Mode, now: () => number = Date.now) {
  let combo = 0, xp = 0, right = 0, total = 0;
  const pending: Attempt[] = [];
  return {
    async answer(card: QuestionCard, response: string | number, ms: number): Promise<AnswerResult> {
      const correct = grade(card, response);
      combo = correct ? combo + 1 : 0;
      const gained = xpForAnswer(correct, combo - 1 < 0 ? 0 : combo - 1);
      xp += gained; total++; if (correct) right++;
      const at = now();
      pending.push({ id: newAttemptId(at), cardId: card.id, itemId: card.itemId, skill: card.skill, mode, correct, ms, at, response: String(response) });
      if (mode !== "battle") await store.putSrs([nextSrs(await store.getSrs(card.itemId), card.itemId, correct, at)]);
      return { correct, xp: gained, combo };
    },
    async finish() {
      await store.addAttempts(pending.splice(0));
      return { xp, right, total, rate: total ? right / total : 0 };
    },
  };
}

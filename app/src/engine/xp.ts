// XP와 레벨. 숫자는 모두 설정에서 온다.
import { SETTINGS } from "@/config/settings";

export function xpForAnswer(correct: boolean, combo: number): number {
  const x = SETTINGS.xp;
  if (!correct) return x.wrong;
  return x.correct + Math.min(combo, x.comboMax) * x.comboBonus;
}

export function levelFromXp(total: number): { level: number; into: number; need: number } {
  let level = 1, left = total;
  while (left >= SETTINGS.levelXp(level)) { left -= SETTINGS.levelXp(level); level++; }
  return { level, into: left, need: SETTINGS.levelXp(level) };
}

export function stars(rate: number): 0 | 1 | 2 | 3 {
  const [a, b, c] = SETTINGS.starRates;
  return rate >= c ? 3 : rate >= b ? 2 : rate >= a ? 1 : 0;
}

// 몬스터 복습: 라이트너 상자 1~5 (1·3·7·14·30일). 틀리면 상자 1로.
import { SETTINGS } from "@/config/settings";

export type SrsState = { itemId: string; box: number; due: number; lapses: number };
const DAY = 86_400_000;

export function nextSrs(prev: SrsState | undefined, itemId: string, correct: boolean, now: number): SrsState {
  const boxes = SETTINGS.srsBoxesDays;
  const box = correct ? Math.min((prev?.box ?? 0) + 1, boxes.length) : 1;
  return { itemId, box, due: now + boxes[box - 1] * DAY, lapses: (prev?.lapses ?? 0) + (correct ? 0 : 1) };
}

export const isDue = (s: SrsState, now: number) => s.due <= now;

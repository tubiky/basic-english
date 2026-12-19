// 진행 규칙 (연속 학습일, 잠금 해제, 오늘의 목표). 저장과 분리된 순수 함수.
import type { Profile } from "@/store/types";

export const today = (d = new Date()) => {
  const k = new Date(d.getTime() + 9 * 3600_000); // 한국 시간 기준 하루
  return k.toISOString().slice(0, 10);
};
const dayDiff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

export function newProfile(now = Date.now()): Profile {
  return {
    nickname: "모험가", xp: 0, coins: 0,
    streak: { count: 0, lastDay: "", shields: 1 },
    stars: {}, progress: {},
    daily: { day: today(new Date(now)), reviewed: 0, cleared: 0, dungeon: 0, minutes: 0 },
    badges: [], sound: true, createdAt: now,
  };
}

/** 오늘 처음 학습을 끝냈을 때 연속 학습일을 갱신한다. 하루 빠지면 방패 1개로 지킨다. */
export function touchStreak(p: Profile, day = today()): Profile {
  const s = { ...p.streak };
  if (s.lastDay === day) return p;
  const gap = s.lastDay ? dayDiff(s.lastDay, day) : 99;
  if (gap === 1) s.count += 1;
  else if (gap === 2 && s.shields > 0) { s.shields -= 1; s.count += 1; }
  else s.count = 1;
  if (s.count > 0 && s.count % 7 === 0) s.shields = Math.min(s.shields + 1, 2);
  s.lastDay = day;
  return { ...p, streak: s };
}

/** 날이 바뀌면 오늘 기록을 새로 시작 */
export function rollDaily(p: Profile, day = today()): Profile {
  return p.daily?.day === day ? p : { ...p, daily: { day, reviewed: 0, cleared: 0, dungeon: 0, minutes: 0 } };
}

/** 앞 스테이지에서 별을 하나라도 받아야 다음이 열린다 */
export function unlocked(p: Profile, ids: string[], i: number) {
  return i === 0 || (p.stars[ids[i - 1]] ?? 0) > 0;
}

export function quests(p: Profile, dueCount: number) {
  const d = p.daily;
  return [
    { label: "몬스터 복습 10마리", done: d.reviewed >= 10 || (dueCount === 0 && d.reviewed > 0) },
    { label: "새 스테이지 1개 클리어", done: d.cleared >= 1 },
    { label: "문법 던전 1층 클리어", done: d.dungeon >= 1 },
  ];
}

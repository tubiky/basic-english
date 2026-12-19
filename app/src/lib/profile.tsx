"use client";
// 프로필을 앱 전체에 나눠 주는 곳. 화면은 useProfile() 만 쓴다.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getStore } from "@/store";
import type { Profile } from "@/store/types";
import { newProfile, rollDaily, touchStreak } from "./progress";
import { setSound } from "./sfx";

type Ctx = {
  profile?: Profile;
  update: (fn: (p: Profile) => Profile) => Promise<Profile>;
  /** 한 판을 끝냈을 때: XP·별·진행·오늘 기록·연속 학습일을 한 번에 반영 */
  finishRun: (r: { xp: number; stageId?: string; stars?: 0 | 1 | 2 | 3; step?: number; kind?: "stage" | "dungeon" | "review" | "trial"; count?: number }) => Promise<Profile>;
};
const C = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile>();
  useEffect(() => {
    getStore().getProfile().then(async (p) => {
      const q = rollDaily(p ?? newProfile());
      await getStore().saveProfile(q);
      setSound(q.sound);
      setProfile(q);
    });
  }, []);
  const update = useCallback(async (fn: (p: Profile) => Profile) => {
    const cur = rollDaily((await getStore().getProfile()) ?? newProfile());
    const next = fn(cur);
    await getStore().saveProfile(next);
    setSound(next.sound);
    setProfile(next);
    return next;
  }, []);
  const finishRun: Ctx["finishRun"] = useCallback((r) => update((p) => {
    let q: Profile = { ...p, xp: p.xp + r.xp, coins: p.coins + Math.floor(r.xp / 10), stars: { ...p.stars }, progress: { ...p.progress }, daily: { ...p.daily } };
    if (r.stageId && r.stars !== undefined) {
      const before = q.stars[r.stageId] ?? 0;
      if (r.stars > before) q.stars[r.stageId] = r.stars;
      if (r.stars > 0 && before === 0) { if (r.kind === "dungeon") q.daily.dungeon++; else q.daily.cleared++; }
    }
    if (r.stageId && r.step !== undefined) q.progress[r.stageId] = Math.max(q.progress[r.stageId] ?? 0, r.step);
    if (r.kind === "review") q.daily.reviewed += r.count ?? 0;
    q = touchStreak(q);
    return q;
  }), [update]);
  return <C.Provider value={{ profile, update, finishRun }}>{children}</C.Provider>;
}

export function useProfile() {
  const c = useContext(C);
  if (!c) throw new Error("ProfileProvider 밖");
  return c;
}

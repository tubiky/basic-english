"use client";
// 로그인 상태와 연구 참여 상태. 서버가 없거나 로그인하지 않았으면 게스트.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { setStore } from "@/store";
import { indexedDbStore } from "@/store/indexeddb";
import { syncedStore, pullFromServer } from "@/store/synced";

export type Me =
  | { kind: "guest" }
  | { kind: "teacher"; name: string; role: string }
  | {
      kind: "student"; loginId: string; nickname: string; className: string | null;
      participant: { code: string; group: "experimental" | "control" | null; consentStudent: boolean; consentGuardian: boolean; withdrawn: boolean } | null;
      research: { studyActive: boolean; openPhase: "pre" | "post" | "delayed" | null; probeDone: string[] };
    };

type Ctx = { me: Me | null; refresh: () => Promise<Me> };
const C = createContext<Ctx>({ me: null, refresh: async () => ({ kind: "guest" }) });

async function load(): Promise<Me> {
  try {
    const r = await fetch("/api/me", { cache: "no-store" });
    return r.ok ? ((await r.json()) as Me) : { kind: "guest" };
  } catch { return { kind: "guest" }; }
}

let synced = false;
export function MeProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const refresh = useCallback(async () => {
    const m = await load();
    if (m.kind === "student" && !synced && typeof indexedDB !== "undefined") { synced = true; setStore(syncedStore(indexedDbStore())); }
    setMe(m);
    return m;
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return <C.Provider value={{ me, refresh }}>{children}</C.Provider>;
}
export const useMe = () => useContext(C);
export { pullFromServer };

/** 통제집단이 연구 기간 중이면 발음 훈련(파닉스·소리의 신전)을 잠근다 */
export function soundTrainingLocked(me: Me | null) {
  return !!me && me.kind === "student" && !!me.participant && !me.participant.withdrawn && me.participant.group === "control" && me.research.studyActive;
}
/** 지금 볼 수 있는 검사 회차 (없으면 null) */
export function probeAvailable(me: Me | null) {
  if (!me || me.kind !== "student" || !me.participant) return null;
  const p = me.participant, r = me.research;
  if (!p.consentStudent || !p.consentGuardian || p.withdrawn || !r.openPhase || r.probeDone.includes(r.openPhase)) return null;
  return r.openPhase;
}

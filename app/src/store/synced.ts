// 회원 저장소: 기기 안 저장(IndexedDB)은 그대로 쓰고, 바뀐 내용을 모아서 서버로 보낸다.
import type { Store, Profile } from "./types";
import type { Attempt } from "@/engine/attempt";
import type { SrsState } from "@/engine/srs";

export function syncedStore(base: Store): Store {
  const attempts: Attempt[] = [], srs = new Map<string, SrsState>();
  let profile: Profile | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let busy = false;
  const flush = (keepalive = false) => {
    clearTimeout(timer);
    if (busy || (!attempts.length && !srs.size && !profile)) return;
    const a = attempts.splice(0, 500), sv = [...srs.values()].slice(0, 500), p = profile;
    sv.forEach((x) => srs.delete(x.itemId)); profile = null; busy = true;
    fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive, body: JSON.stringify({ profile: p ?? undefined, attempts: a, srs: sv }) })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); })
      .catch(() => { // 실패하면 다시 넣어 두고 나중에 보낸다
        attempts.unshift(...a); sv.forEach((x) => { if (!srs.has(x.itemId)) srs.set(x.itemId, x); }); profile ??= p;
      })
      .finally(() => { busy = false; if (attempts.length || srs.size || profile) later(); });
  };
  function later() { clearTimeout(timer); timer = setTimeout(() => flush(), 3000); }
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(true); });
  return {
    ...base,
    async saveProfile(p) { await base.saveProfile(p); profile = p; later(); },
    async addAttempts(a) { await base.addAttempts(a); attempts.push(...a); later(); },
    async putSrs(list) { await base.putSrs(list); list.forEach((s) => srs.set(s.itemId, s)); later(); },
  };
}

/** 로그인 직후: 서버에 기록이 있으면 이 기기로 가져오고, 없으면 이 기기 기록을 올린다 */
export async function pullFromServer(base: Store): Promise<"pulled" | "pushed" | "none"> {
  try {
    const r = await fetch("/api/sync", { cache: "no-store" });
    if (!r.ok) return "none";
    const d = (await r.json()) as { profile: Profile | null; srs: SrsState[] };
    const local = await base.getProfile();
    if (d.profile && (!local || (d.profile.xp ?? 0) >= (local.xp ?? 0))) {
      await base.saveProfile(d.profile);
      await base.putSrs(d.srs);
      return "pulled";
    }
    if (local) {
      const srs = await base.allSrs(), attempts = await base.attempts();
      for (let i = 0; i < Math.max(1, Math.ceil(attempts.length / 500)); i++) {
        await fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile: i === 0 ? local : undefined, attempts: attempts.slice(i * 500, i * 500 + 500), srs: i === 0 ? srs.slice(0, 500) : [] }) });
      }
      return "pushed";
    }
  } catch { /* 오프라인 */ }
  return "none";
}

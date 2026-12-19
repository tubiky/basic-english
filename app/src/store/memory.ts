// 메모리 저장소: 테스트와 저장소를 못 쓰는 브라우저용
import type { Store, Profile } from "./types";
import type { Attempt } from "@/engine/attempt";
import type { SrsState } from "@/engine/srs";

export function memoryStore(): Store {
  let profile: Profile | undefined;
  let log: Attempt[] = [];
  const srs = new Map<string, SrsState>();
  return {
    async getProfile() { return profile && structuredClone(profile); },
    async saveProfile(p) { profile = structuredClone(p); },
    async addAttempts(a) { log.push(...a); },
    async attempts(f) { return log.filter((x) => (!f?.itemId || x.itemId === f.itemId) && (!f?.since || x.at >= f.since)); },
    async getSrs(id) { return srs.get(id); },
    async putSrs(list) { for (const s of list) srs.set(s.itemId, s); },
    async dueSrs(now) { return [...srs.values()].filter((s) => s.due <= now).sort((a, b) => a.due - b.due); },
    async allSrs() { return [...srs.values()]; },
    async clear() { profile = undefined; log = []; srs.clear(); },
  };
}

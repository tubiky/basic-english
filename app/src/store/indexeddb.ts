// 기기 안 저장소 (게스트 모드). 외부 라이브러리 없이 IndexedDB 를 직접 쓴다.
import type { Store, Profile } from "./types";
import type { Attempt } from "@/engine/attempt";
import type { SrsState } from "@/engine/srs";

const DB = "basic-english";
const VERSION = 1;

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      // 새 저장 공간이 필요하면 VERSION 을 올리고 여기에 추가한다.
      if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
      if (!db.objectStoreNames.contains("attempts")) {
        const s = db.createObjectStore("attempts", { keyPath: "id" });
        s.createIndex("itemId", "itemId"); s.createIndex("at", "at");
      }
      if (!db.objectStoreNames.contains("srs")) {
        const s = db.createObjectStore("srs", { keyPath: "itemId" });
        s.createIndex("due", "due");
      }
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

const wrap = <T>(r: IDBRequest<T>) => new Promise<T>((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const done = (tx: IDBTransaction) => new Promise<void>((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });

export function indexedDbStore(): Store {
  const dbp = open();
  const tx = async (names: string[], mode: IDBTransactionMode) => (await dbp).transaction(names, mode);
  return {
    async getProfile() { return wrap((await tx(["kv"], "readonly")).objectStore("kv").get("profile")) as Promise<Profile | undefined>; },
    async saveProfile(p) { const t = await tx(["kv"], "readwrite"); t.objectStore("kv").put(p, "profile"); await done(t); },
    async addAttempts(a) { const t = await tx(["attempts"], "readwrite"); const s = t.objectStore("attempts"); a.forEach((x) => s.put(x)); await done(t); },
    async attempts(f) {
      const s = (await tx(["attempts"], "readonly")).objectStore("attempts");
      const all = (await wrap(f?.itemId ? s.index("itemId").getAll(f.itemId) : s.getAll())) as Attempt[];
      return f?.since ? all.filter((x) => x.at >= f.since!) : all;
    },
    async getSrs(id) { return wrap((await tx(["srs"], "readonly")).objectStore("srs").get(id)) as Promise<SrsState | undefined>; },
    async putSrs(list) { const t = await tx(["srs"], "readwrite"); const s = t.objectStore("srs"); list.forEach((x) => s.put(x)); await done(t); },
    async dueSrs(now) {
      const idx = (await tx(["srs"], "readonly")).objectStore("srs").index("due");
      return wrap(idx.getAll(IDBKeyRange.upperBound(now))) as Promise<SrsState[]>;
    },
    async allSrs() { return wrap((await tx(["srs"], "readonly")).objectStore("srs").getAll()) as Promise<SrsState[]>; },
    async clear() { const t = await tx(["kv", "attempts", "srs"], "readwrite"); ["kv", "attempts", "srs"].forEach((n) => t.objectStore(n).clear()); await done(t); },
  };
}

import type { Store } from "./types";
import { memoryStore } from "./memory";
import { indexedDbStore } from "./indexeddb";

let current: Store | undefined;
/** 지금 쓰는 저장소. 2단계에서 회원이면 서버 저장소를 돌려주도록 여기만 바꾼다. */
export function getStore(): Store {
  if (!current) current = typeof indexedDB !== "undefined" ? indexedDbStore() : memoryStore();
  return current;
}
export function setStore(s: Store) { current = s; }
export type { Store, Profile } from "./types";

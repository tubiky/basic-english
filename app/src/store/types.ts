// 저장소 어댑터: 1단계는 기기 안(IndexedDB), 2단계 회원은 서버로 바꿔 끼운다.
// 화면과 엔진은 이 인터페이스만 안다.
import type { Attempt } from "@/engine/attempt";
import type { SrsState } from "@/engine/srs";

export type Profile = {
  nickname: string; xp: number; coins: number;
  streak: { count: number; lastDay: string; shields: number };
  stars: Record<string, 0 | 1 | 2 | 3>;   // 스테이지 id → 별
  badges: string[];
  createdAt: number;
};

export interface Store {
  getProfile(): Promise<Profile | undefined>;
  saveProfile(p: Profile): Promise<void>;
  addAttempts(a: Attempt[]): Promise<void>;
  attempts(filter?: { itemId?: string; since?: number }): Promise<Attempt[]>;
  getSrs(itemId: string): Promise<SrsState | undefined>;
  putSrs(s: SrsState[]): Promise<void>;
  dueSrs(now: number): Promise<SrsState[]>;
  clear(): Promise<void>;
}

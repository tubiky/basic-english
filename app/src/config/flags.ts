// 기능 스위치: 전체 기본값 + 반별 덮어쓰기 (설계서 6.1 원칙 6).
// 게스트와 회원이 같은 코드를 쓰고, 다른 것은 스위치뿐이다.
export type FlagName = "battle" | "league" | "ghostBattle" | "teacherView" | "sync";
const DEFAULTS: Record<FlagName, boolean> = {
  battle: false, league: false, ghostBattle: false, teacherView: false, sync: false,
};
export type FlagOverrides = Partial<Record<FlagName, boolean>>;
export function isOn(name: FlagName, ...overrides: (FlagOverrides | undefined)[]): boolean {
  let v = DEFAULTS[name];
  for (const o of overrides) if (o && o[name] !== undefined) v = o[name]!;
  return v;
}

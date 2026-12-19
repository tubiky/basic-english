// 규칙과 숫자는 코드에 흩어 두지 않고 여기 모은다 (설계서 6.1 원칙 5).
export const SETTINGS = {
  srsBoxesDays: [1, 3, 7, 14, 30],      // 몬스터 복습 간격 (상자 1~5)
  stageClearRate: 0.8,                   // 보스전 통과 기준
  starRates: [0.8, 0.9, 1.0],            // 별 1·2·3개 기준
  grammarPass: 10,                       // 문법 12문제 중 통과 개수
  xp: { correct: 10, wrong: 2, comboBonus: 2, comboMax: 10, stageClear: 50, bossClear: 100, review: 5 },
  levelXp: (level: number) => 100 + (level - 1) * 50, // 다음 레벨까지 필요한 XP
  battle: { questions: 10, secondsPerQuestion: 10, wrongLockoutMs: 1000 },
  // 콤보 러시: 10초에서 시작, 맞힐 때마다 1초씩 줄어 최소 6초
  comboRush: { startSec: 10, minSec: 6, stepSec: 1 },
  dailyGoalMinutes: 15,
} as const;
export type Settings = typeof SETTINGS;

// 레벨 칭호 (이 레벨부터)
export const TITLES: [number, string][] = [
  [1, "견습 모험가"], [3, "숲의 탐험가"], [6, "룬 해독자"], [10, "바람의 기사"],
  [15, "문장 마법사"], [20, "시간의 수호자"], [30, "하늘섬의 현자"], [40, "전설의 언어술사"],
];
export const titleFor = (level: number) => [...TITLES].reverse().find(([l]) => level >= l)![1];

// 모험 지도 지역
export const REGIONS = [
  { id: "forest", name: "시작의 숲", kind: "vocab", from: 1, to: 20, color: "#3FBF8F" },
  { id: "mountain", name: "바람의 산맥", kind: "vocab", from: 21, to: 40, color: "#6FC3FF" },
  { id: "village", name: "문장 마을", kind: "grammar", stage: "A", color: "#7FE0B4" },
  { id: "tower", name: "시간의 탑", kind: "grammar", stage: "B", color: "#E8B84A" },
  { id: "island", name: "하늘 섬", kind: "vocab", from: 41, to: 100, color: "#B38CFF" },
  { id: "temple", name: "소리의 신전", kind: "ipa", color: "#FF8A5B" },
] as const;

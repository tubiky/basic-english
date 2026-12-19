// 규칙과 숫자는 코드에 흩어 두지 않고 여기 모은다 (설계서 6.1 원칙 5).
export const SETTINGS = {
  srsBoxesDays: [1, 3, 7, 14, 30],      // 몬스터 복습 간격 (상자 1~5)
  stageClearRate: 0.8,                   // 보스전 통과 기준
  starRates: [0.8, 0.9, 1.0],            // 별 1·2·3개 기준
  grammarPass: 10,                       // 문법 12문제 중 통과 개수
  xp: { correct: 10, wrong: 2, comboBonus: 2, comboMax: 10, stageClear: 50, bossClear: 100, review: 5 },
  levelXp: (level: number) => 100 + (level - 1) * 50, // 다음 레벨까지 필요한 XP
  battle: { questions: 10, secondsPerQuestion: 10, wrongLockoutMs: 1000 },
  dailyGoalMinutes: 15,
} as const;
export type Settings = typeof SETTINGS;

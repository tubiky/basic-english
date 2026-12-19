// 문제 카드: 모든 게임이 같은 카드 형식을 쓴다 (설계서 6.1 원칙 2·3).
// 게임은 카드를 '어떻게 보여 줄지'만 정하고, 채점·기록은 공통이다.
export type Skill = "meaning" | "spelling" | "ipa" | "listening" | "stress" | "grammar";

export type CardAnswer =
  | { kind: "pick"; options: string[]; answer: string }          // 보기 고르기
  | { kind: "type"; answer: string; accept?: string[] }           // 직접 쓰기
  | { kind: "order"; tokens: string[]; answer: string }           // 단어 배열
  | { kind: "tap"; parts: string[]; answer: number };             // 음절 터치

export type QuestionCard = {
  id: string;            // 같은 문제는 항상 같은 id (기록·복습 연결)
  itemId: string;        // 배우는 대상 (단어 id, 문법 문제 id 등)
  skill: Skill;
  label?: string;        // 질문 위 안내 문구 (없으면 skill 기본 문구)
  prompt: string;        // 화면에 보이는 질문
  sub?: string;          // 보조 정보 (발음기호, 해석 등)
  audio?: string;        // 들려줄 영어 (음성 합성/파일)
  answer: CardAnswer;
  explain?: string;
};

const norm = (s: string) =>
  s.normalize("NFC").trim().replace(/\s+/g, " ").replace(/[’']/g, "'").replace(/[.?!]$/, "").toLowerCase();

export function grade(card: QuestionCard, response: string | number): boolean {
  const a = card.answer;
  switch (a.kind) {
    case "pick": return response === a.answer;
    case "tap": return response === a.answer;
    case "order": return norm(String(response)) === norm(a.answer);
    case "type": return [a.answer, ...(a.accept ?? [])].some((x) => norm(x) === norm(String(response)));
  }
}

/** 두 글자열의 편집 거리 (철자 '거의 맞음' 판단용) */
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** 쓰기 문제에서 한 글자만 틀렸는지 (오답이지만 '거의 맞았어요' 안내) */
export function nearMiss(card: QuestionCard, response: string | number): boolean {
  const a = card.answer;
  if (a.kind !== "type" || grade(card, response)) return false;
  const r = norm(String(response));
  return [a.answer, ...(a.accept ?? [])].some((x) => editDistance(norm(x), r) === 1);
}

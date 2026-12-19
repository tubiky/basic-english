// 콘텐츠 팩 형식. 내용은 코드가 아니라 데이터다 (설계서 6.1 원칙 1).
export type Word = {
  id: string; word: string; ipa: string; pos: string[]; pos_ko: string;
  meaning: string; example: string; example_ko: string; note: string;
  level: "elem" | "mid"; alts: string[];
};
export type VocabSet = { id: string; no: number; theme: string; words: Word[] };

export type IpaWord = { word: string; ipa: string };
export type IpaTrial = {
  id: string; no: number; title: string; rune_title: string;
  cards: { title: string; body: string }[];
  runes: { symbol: string; desc: string; words: IpaWord[] }[];
  pairs: { a: string; a_ipa: string; b: string; b_ipa: string }[];
  homophones: { a: string; b: string; ipa: string; wrong: IpaWord[] }[];
  decode: IpaWord[];
  stress: { word: string; syllables: string[]; stressed: number }[];
};

export type PhonicsUnit = {
  id: string; no: number; kind: "letters" | "contrast"; title: string; quiz_label: string;
  cards: { title: string; body: string }[];
  sounds: { label: string; symbol: string; desc: string; words: IpaWord[] }[];
  pairs: { a: string; a_ipa: string; b: string; b_ipa: string }[];
};

// 모든 문제에 instruction(무엇을 하라는지)이 붙는다
export type GrammarQuiz = { instruction: string } & (
  | { id: string; type: "choice"; prompt: string; answer: string; options: string[]; explain: string }
  | { id: string; type: "order"; prompt: string; answer: string; tokens: string[]; explain: string }
  | { id: string; type: "fix"; prompt: string; answer: string; wrong_part: string; explain: string }
  | { id: string; type: "blank" | "write"; prompt: string; answer: string; also_accept?: string[]; explain: string });

export type GrammarUnit = {
  id: string; title: string; floor: string;
  cards: { title: string; body: string; example: string; example_en?: string }[];
  quiz: GrammarQuiz[];
  battle: { id: string; sentence: string; answer: string; wrong: string[] }[];
};

export type ContentPack = {
  pack: string; version: number;
  vocab_sets: VocabSet[]; ipa_trials: IpaTrial[]; grammar_units: GrammarUnit[]; phonics_units: PhonicsUnit[];
};

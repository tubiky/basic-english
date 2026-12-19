// 콘텐츠 → 문제 카드. 새 게임·새 문제 유형은 여기에 생성기를 하나 추가한다.
import type { VocabSet, Word, GrammarUnit, IpaTrial, PhonicsUnit } from "@/content/types";
import type { QuestionCard } from "./card";
import { rng, sample, shuffle } from "./random";

/** 뜻 고르기: 영어 단어 → 우리말 뜻 4지선다 */
export function meaningCards(set: VocabSet, pool: Word[], seed = 1): QuestionCard[] {
  const r = rng(seed);
  return set.words.map((w) => {
    const wrong = sample(pool, 3, r, (x) => x.id === w.id || x.meaning === w.meaning).map((x) => x.meaning);
    return {
      id: `meaning:${w.id}`, itemId: w.id, skill: "meaning", prompt: w.word, sub: w.ipa, audio: w.word,
      answer: { kind: "pick", options: shuffle([w.meaning, ...wrong], r), answer: w.meaning },
    };
  });
}

/** 룬 해독: 발음기호 → 단어 고르기 */
export function ipaCards(words: { id?: string; word: string; ipa: string }[], seed = 1): QuestionCard[] {
  const r = rng(seed);
  return words.map((w) => {
    const wrong = sample(words, 3, r, (x) => x.word === w.word).map((x) => x.word);
    const itemId = w.id ?? `w-${w.word}`;
    return {
      id: `ipa:${itemId}`, itemId, skill: "ipa", prompt: w.ipa,
      answer: { kind: "pick", options: shuffle([w.word, ...wrong], r), answer: w.word },
    };
  });
}

/** 스펠링: 뜻과 소리 → 철자 쓰기 */
export function spellingCards(set: VocabSet): QuestionCard[] {
  return set.words.map((w) => ({
    id: `spell:${w.id}`, itemId: w.id, skill: "spelling", prompt: w.meaning, sub: w.ipa, audio: w.word,
    answer: { kind: "type", answer: w.word, accept: w.alts },
  }));
}

/** 소리 구별(최소대립쌍): 들은 단어 고르기 */
export function pairCards(trial: { id: string; pairs: IpaTrial["pairs"] }, seed = 1): QuestionCard[] {
  const r = rng(seed);
  return trial.pairs.map((p) => {
    const pickA = r() < 0.5;
    const target = pickA ? p.a : p.b;
    return {
      id: `pair:${trial.id}:${p.a}-${p.b}:${target}`, itemId: `pair:${p.a}-${p.b}`, skill: "listening",
      prompt: "들리는 단어는?", audio: target,
      answer: { kind: "pick", options: [p.a, p.b], answer: target },
      explain: `${p.a} ${p.a_ipa} / ${p.b} ${p.b_ipa}`,
    };
  });
}

/** 같은 소리 찾기: 철자는 다르고 소리는 같은 단어 (see/sea). 소리로는 구별할 수 없으므로 발음기호로 묶는다 */
export function homophoneCards(trial: IpaTrial, seed = 1): QuestionCard[] {
  const r = rng(seed);
  return trial.homophones.map((h) => ({
    id: `homo:${h.a}-${h.b}`, itemId: `homo:${h.a}-${h.b}`, skill: "ipa", label: "이 단어와 소리가 똑같은 단어는?",
    prompt: h.a, sub: h.ipa, audio: h.a,
    answer: { kind: "pick", options: shuffle([h.b, ...h.wrong.map((w) => w.word)], r), answer: h.b },
    explain: `${h.a}와 ${h.b}는 철자는 달라도 둘 다 ${h.ipa}. ` + h.wrong.map((w) => `${w.word} ${w.ipa}`).join(", "),
  }));
}

/** 파닉스: 단어를 듣고 그 소리의 철자 고르기 (보기는 소리가 다른 철자만) */
export function soundLetterCards(unit: PhonicsUnit, seed = 1): QuestionCard[] {
  const r = rng(seed);
  return unit.sounds.flatMap((s) => s.words.map((w) => {
    const wrong = sample(unit.sounds, 3, r, (x) => x.symbol === s.symbol).map((x) => x.label);
    return {
      id: `letter:${unit.id}:${w.word}`, itemId: `letter:${unit.id}:${s.label}`, skill: "listening" as const, label: unit.quiz_label,
      prompt: "", audio: w.word,
      answer: { kind: "pick" as const, options: shuffle([s.label, ...wrong], r), answer: s.label },
      explain: `${w.word} ${w.ipa} — ${s.label} ${s.symbol}`,
    };
  }));
}

/** 강세 맞히기 */
export function stressCards(trial: IpaTrial): QuestionCard[] {
  return trial.stress.map((s) => ({
    id: `stress:${s.word}`, itemId: `w-${s.word}`, skill: "stress", prompt: "가장 세게 들리는 부분은?",
    audio: s.word, answer: { kind: "tap", parts: s.syllables, answer: s.stressed },
  }));
}

/** 문법 확인 문제 12개 */
export function grammarCards(unit: GrammarUnit, seed = 1): QuestionCard[] {
  const r = rng(seed);
  return unit.quiz.map((q) => {
    const base = { id: q.id, itemId: q.id, skill: "grammar" as const, label: q.instruction, prompt: q.prompt, explain: q.explain };
    switch (q.type) {
      case "choice": return { ...base, answer: { kind: "pick", options: shuffle(q.options, r), answer: q.answer } };
      case "order": return { ...base, answer: { kind: "order", tokens: shuffle(q.tokens, r), answer: q.answer } };
      case "fix": return { ...base, sub: `힌트: '${q.wrong_part}' 부분이 틀렸어요`, answer: { kind: "type", answer: q.answer } };
      default: return { ...base, answer: { kind: "type", answer: q.answer, accept: q.also_accept } };
    }
  });
}

/** 결투장 문법 빈칸 */
export function battleGrammarCards(unit: GrammarUnit, seed = 1): QuestionCard[] {
  const r = rng(seed);
  return unit.battle.map((b) => ({
    id: b.id, itemId: b.id, skill: "grammar", label: "빈칸에 알맞은 말을 고르세요.", prompt: b.sentence,
    answer: { kind: "pick", options: shuffle([b.answer, ...b.wrong], r), answer: b.answer },
  }));
}

// 콘텐츠 팩 불러오기. 새 팩은 여기 목록에만 추가하면 된다.
import core1 from "./packs/core-1.json";
import type { ContentPack, VocabSet, GrammarUnit, IpaTrial, Word, PhonicsUnit } from "./types";

export const PACKS: ContentPack[] = [core1 as ContentPack];

export const vocabSets = (): VocabSet[] => PACKS.flatMap((p) => p.vocab_sets);
export const grammarUnits = (): GrammarUnit[] => PACKS.flatMap((p) => p.grammar_units);
export const phonicsUnits = (): PhonicsUnit[] => PACKS.flatMap((p) => p.phonics_units ?? []);
export const ipaTrials = (): IpaTrial[] => PACKS.flatMap((p) => p.ipa_trials);

const wordIndex = new Map<string, Word>();
export function findWord(id: string): Word | undefined {
  if (!wordIndex.size) for (const s of vocabSets()) for (const w of s.words) wordIndex.set(w.id, w);
  return wordIndex.get(id);
}

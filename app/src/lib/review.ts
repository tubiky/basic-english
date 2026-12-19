// 복습할 항목(itemId) → 문제 카드. 단어는 뜻·발음기호·철자 중 하나로 번갈아 낸다.
import { vocabSets, grammarUnits, ipaTrials, phonicsUnits } from "@/content";
import { meaningCards, ipaCards, spellingCards, grammarCards, pairCards, homophoneCards, soundLetterCards } from "@/engine/generators";
import type { QuestionCard } from "@/engine/card";
import type { SrsState } from "@/engine/srs";
import { rng } from "@/engine/random";

export function reviewCards(due: SrsState[], seed: number, limit = 20): QuestionCard[] {
  const r = rng(seed);
  const sets = vocabSets(), pool = sets.flatMap((s) => s.words);
  const byItem = new Map<string, QuestionCard[]>();
  const add = (c: QuestionCard) => { const l = byItem.get(c.itemId) ?? []; l.push(c); byItem.set(c.itemId, l); };
  for (const s of sets) [...meaningCards(s, pool, seed), ...ipaCards(s.words, seed), ...spellingCards(s)].forEach(add);
  for (const u of grammarUnits()) grammarCards(u, seed).forEach(add);
  for (const t of ipaTrials()) [...pairCards(t, seed), ...homophoneCards(t, seed)].forEach(add);
  for (const u of phonicsUnits()) [...soundLetterCards(u, seed), ...pairCards(u, seed)].forEach(add);
  const out: QuestionCard[] = [];
  for (const d of due) {
    const l = byItem.get(d.itemId);
    if (l?.length) out.push(l[Math.floor(r() * l.length)]);
    if (out.length >= limit) break;
  }
  return out;
}

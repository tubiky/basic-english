// 콘텐츠 검사기: 팩을 고칠 때마다 테스트로 돌린다 (설계서 6.6).
import type { ContentPack } from "./types";

export function validatePack(p: ContentPack): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  const dup = (id: string) => (ids.has(id) ? errs.push(`중복 id ${id}`) : ids.add(id));
  for (const s of p.vocab_sets) {
    dup(s.id);
    if (s.words.length !== 20) errs.push(`${s.id}: 단어 ${s.words.length}개`);
    for (const w of s.words) {
      dup(w.id);
      if (!/^\[[^\[\]]+\]$/.test(w.ipa)) errs.push(`${w.word}: 발음기호 형식`);
      if (!w.ipa.normalize("NFD").includes("\u0301")) errs.push(`${w.word}: 강세 없음`);
      if (!w.meaning || !w.example) errs.push(`${w.word}: 뜻·예문 없음`);
    }
  }
  for (const u of p.grammar_units) {
    dup(u.id);
    for (const q of u.quiz) {
      dup(q.id);
      if (q.type === "choice" && !q.options.includes(q.answer)) errs.push(`${q.id}: 정답이 보기에 없음`);
      if (q.type === "order") {
        const a = q.answer.replace(/[.?!]$/, "").split(" ").sort().join(" ");
        if (a !== [...q.tokens].sort().join(" ")) errs.push(`${q.id}: 배열 단어 불일치`);
      }
    }
    for (const b of u.battle) {
      dup(b.id);
      if (!b.sentence.includes("___") || b.wrong.includes(b.answer)) errs.push(`${b.id}: 결투 문제 형식`);
    }
  }
  for (const t of p.ipa_trials) {
    dup(t.id);
    for (const x of t.pairs) if (x.a_ipa === x.b_ipa) errs.push(`${t.id}: ${x.a}/${x.b} 발음이 같아 소리로 구별 불가`);
    for (const s of t.stress) if (s.syllables.join("").toLowerCase() !== s.word) errs.push(`${t.id}: ${s.word} 음절`);
  }
  for (const u of p.phonics_units ?? []) {
    dup(u.id);
    for (const x of u.pairs) if (x.a_ipa === x.b_ipa) errs.push(`${u.id}: ${x.a}/${x.b} 발음이 같아 소리로 구별 불가`);
    if (u.kind === "letters" && new Set(u.sounds.map((s) => s.label)).size !== u.sounds.length) errs.push(`${u.id}: 철자 이름 중복`);
  }
  return errs;
}

import { describe, it, expect } from "vitest";
import { PACKS, vocabSets, grammarUnits, ipaTrials, phonicsUnits } from "@/content";
import { validatePack } from "@/content/validate";
import { grade, nearMiss } from "@/engine/card";
import { meaningCards, ipaCards, spellingCards, pairCards, stressCards, grammarCards, battleGrammarCards, homophoneCards, soundLetterCards } from "@/engine/generators";
import { nextSrs } from "@/engine/srs";
import { levelFromXp, stars } from "@/engine/xp";
import { memoryStore } from "@/store/memory";
import { createSession } from "@/engine/session";
import { isOn } from "@/config/flags";
import probe from "@/content/packs/probe.json";
import voices from "@/content/audio-voices.json";

describe("콘텐츠", () => {
  it("검사기 통과", () => { for (const p of PACKS) expect(validatePack(p)).toEqual([]); });
  it("1차 분량", () => {
    expect(vocabSets()).toHaveLength(10);
    expect(grammarUnits().map((u) => u.id)).toEqual(["A1", "A2", "A3", "A4", "A5"]);
    expect(ipaTrials()).toHaveLength(5);
  });
});

describe("문제 카드", () => {
  const pool = vocabSets().flatMap((s) => s.words);
  it("뜻 고르기: 보기 4개, 정답 포함, 중복 없음", () => {
    for (const c of meaningCards(vocabSets()[0], pool, 7)) {
      if (c.answer.kind !== "pick") throw 0;
      expect(c.answer.options).toHaveLength(4);
      expect(new Set(c.answer.options).size).toBe(4);
      expect(c.answer.options).toContain(c.answer.answer);
    }
  });
  it("같은 시드면 같은 순서", () => {
    expect(meaningCards(vocabSets()[1], pool, 3)).toEqual(meaningCards(vocabSets()[1], pool, 3));
  });
  it("채점: 대소문자·마침표·공백 무시, 다른 철자 인정", () => {
    const spell = spellingCards(vocabSets()[0]).find((c) => c.itemId === "w-hello")!;
    expect(grade(spell, " Hello ")).toBe(true);
    expect(grade(spell, "hi")).toBe(true);
    expect(grade(spell, "helo")).toBe(false);
    expect(nearMiss(spell, "helo")).toBe(true);    // 한 글자 틀림: 오답이지만 '거의 맞음'
    expect(nearMiss(spell, "hallow")).toBe(false);
    const g = grammarCards(grammarUnits()[0]);
    const order = g.find((c) => c.answer.kind === "order")!;
    expect(grade(order, (order.answer as { answer: string }).answer.toUpperCase())).toBe(true);
  });
  it("모든 생성기가 정답을 맞게 채점", () => {
    const t = ipaTrials();
    const cards = [
      ...ipaCards(t[3].decode), ...pairCards(t[3]), ...homophoneCards(t[2]), ...stressCards(t[1]),
      ...grammarUnits().flatMap((u) => [...grammarCards(u), ...battleGrammarCards(u)]),
    ];
    for (const c of cards) expect(grade(c, c.answer.answer as never)).toBe(true);
  });
});

describe("소리 구별", () => {
  it("소리 구별 문제의 두 단어는 발음기호가 달라야 한다", () => {
    for (const t of ipaTrials()) for (const x of t.pairs) expect(x.a_ipa, `${x.a}/${x.b}`).not.toBe(x.b_ipa);
  });
  it("같은 소리 찾기는 수련 3에 6문제", () => {
    expect(homophoneCards(ipaTrials()[2])).toHaveLength(6);
  });
});

describe("문법 문제 지시문", () => {
  it("모든 문제에 무엇을 하라는지 지시문이 있다", () => {
    for (const u of grammarUnits()) for (const q of u.quiz) {
      expect(q.instruction, q.id).toMatch(/[.?]$/);
      expect(q.instruction.length, q.id).toBeGreaterThan(5);
      if (q.type === "fix") expect(q.instruction).toContain("다시 쓰세요");
    }
  });
});

describe("파닉스", () => {
  it("12단원, 소리 비교 7단원", () => {
    expect(phonicsUnits()).toHaveLength(12);
    expect(phonicsUnits().filter((u) => u.kind === "contrast")).toHaveLength(7);
  });
  it("듣고 철자 고르기: 오답 보기는 정답과 소리가 다른 철자만", () => {
    for (const u of phonicsUnits()) for (const c of soundLetterCards(u, 5)) {
      if (c.answer.kind !== "pick") throw 0;
      const sym = (l: string) => u.sounds.find((s) => s.label === l)!.symbol;
      const ans = sym(c.answer.answer);
      expect(c.answer.options.filter((o) => sym(o) === ans)).toHaveLength(1);
      expect(grade(c, c.answer.answer)).toBe(true);
    }
  });
  it("소리 비교 단어쌍은 발음기호가 다르다", () => {
    for (const u of phonicsUnits()) for (const x of u.pairs) expect(x.a_ipa, `${x.a}/${x.b}`).not.toBe(x.b_ipa);
  });
});

describe("복습·XP", () => {
  it("맞히면 상자가 오르고 틀리면 1로", () => {
    let s = nextSrs(undefined, "w-x", true, 0);
    expect(s.box).toBe(1);
    s = nextSrs(s, "w-x", true, 0); expect(s.box).toBe(2); expect(s.due).toBe(3 * 86_400_000);
    s = nextSrs(s, "w-x", false, 0); expect(s.box).toBe(1); expect(s.lapses).toBe(1);
  });
  it("레벨과 별", () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(stars(0.79)).toBe(0); expect(stars(0.85)).toBe(1); expect(stars(1)).toBe(3);
  });
});

describe("학습 한 판", () => {
  it("기록·복습·XP 가 함께 쌓인다", async () => {
    const store = memoryStore();
    const s = createSession(store, "stage", () => 1000);
    const cards = spellingCards(vocabSets()[0]).slice(0, 3);
    await s.answer(cards[0], "people", 900);
    await s.answer(cards[1], "man", 800);
    await s.answer(cards[2], "wrong", 700);
    const r = await s.finish();
    expect(r).toMatchObject({ right: 2, total: 3 });
    expect(r.xp).toBe(10 + 12 + 2);
    expect(await store.attempts()).toHaveLength(3);
    expect((await store.getSrs("w-woman"))!.box).toBe(1);
  });
});

describe("기능 스위치", () => {
  it("반별 설정이 기본값을 덮는다", () => {
    expect(isOn("battle")).toBe(false);
    expect(isOn("battle", { battle: true })).toBe(true);
    expect(isOn("battle", { battle: true }, { battle: false })).toBe(false);
  });
});

describe("여러 화자 음성 (HVPT)", () => {
  it("검사 화자 목소리는 연습 음성에 쓰지 않는다", () => {
    const all = Object.values(voices as Record<string, string[]>).flat();
    expect(all.some((p) => p.includes(probe.voice_perception))).toBe(false);
  });
  it("소리 구별 단어마다 연습 화자가 여러 명", () => {
    const v = voices as Record<string, string[]>;
    for (const u of phonicsUnits()) for (const x of u.pairs) {
      expect(v[x.a.toLowerCase()]?.length ?? 0, x.a).toBeGreaterThanOrEqual(3);
    }
  });
});

"""1차 내용(어휘 1~10세트, 발음 수련 1~5, 문법 A1~A5)을 앱용 콘텐츠 팩 JSON으로 만든다."""
import json, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "data"))
sys.path.insert(0, str(HERE))
from sets_1_10 import SETS
from vocab_1_10 import V
from ipa_trials_1_5 import TRIALS
from grammar_a1_a5 import UNITS
from phonics import PHONICS
from ipa import to_ipa
import cmudict

CMU = cmudict.dict()
WORDS = {x["word"]: x for x in json.load(open(HERE / "data/curriculum_words.json"))}

# 여러 발음이 있는 단어: 이 세트의 뜻·예문에 맞는 발음으로 고정
# 교과서에 흔한 표기를 따른다 (2026-12-19 결정): tomorrow [təmɔ́ːrou], want [wɔ́ːnt], new [njúː], sorry [sɔ́ːri]
IPA_PICK = {
    "family": "[fǽməli]", "hello": "[həlóu]", "read": "[ríːd]", "question": "[kwéstʃən]",
    "today": "[tədéi]", "tomorrow": "[təmɔ́ːrou]", "yesterday": "[jéstərdèi]", "hour": "[áuər]",
    "before": "[bifɔ́ːr]", "weekend": "[wíːkènd]", "live": "[lív]", "get": "[gét]",
    "want": "[wɔ́ːnt]", "use": "[júːz]", "new": "[njúː]", "good": "[gúd]", "nice": "[náis]",
    "every": "[évri]", "market": "[mɑ́ːrkit]", "restaurant": "[réstərənt]", "library": "[láibrèri]", "pencil": "[pénsəl]", "thirty": "[θə́ːrti]", "ear": "[íər]",
    "doctor": "[dɑ́ktər]", "spring": "[spríŋ]", "sorry": "[sɔ́ːri]", "coffee": "[kɔ́ːfi]", "raw": "[rɔ́ː]", "wind": "[wínd]", "umbrella": "[ʌmbrélə]",
}
POS = {"명": "noun", "동": "verb", "형": "adj", "부": "adv", "전": "prep", "감": "interj", "수": "num", "대": "pron"}


def nfc(s):
    return unicodedata.normalize("NFC", s)


def ipa_of(word):
    if word in IPA_PICK:
        return IPA_PICK[word]
    if word in WORDS:
        return WORDS[word]["ipa"]
    prons = CMU.get(word.lower())
    if not prons:
        raise SystemExit(f"발음 없음: {word}")
    return to_ipa(prons[0])


HANGUL = re.compile(r"[\uac00-\ud7a3(]")


def english_of(example: str) -> str:
    """설명 카드 예문에서 소리 내어 읽을 영어만 뽑는다 (우리말 해석, (X) 표시한 틀린 문장, 화살표 제외)"""
    parts = []
    for seg in example.split("/"):
        if "(X)" in seg:
            continue
        seg = seg.replace("(O)", "")
        m = HANGUL.search(seg)
        seg = (seg[: m.start()] if m else seg).replace("→", ",").replace("...", "").strip(" ,-")
        if seg:
            parts.append(seg if seg[-1] in ".?!" else seg + ".")
    return " ".join(parts)


def build():
    vocab_sets = []
    for i, (theme, ws) in enumerate(SETS, 1):
        items = []
        for w in ws.split():
            pos, mean, ex, ex_ko, note = V[w]
            items.append({
                "id": f"w-{w}", "word": w, "ipa": nfc(ipa_of(w)), "pos": [POS[p] for p in pos.split("·")],
                "pos_ko": pos, "meaning": mean, "example": ex, "example_ko": ex_ko, "note": note,
                "level": WORDS[w]["level"], "alts": WORDS[w].get("alts", []),
            })
        vocab_sets.append({"id": f"V{i:03d}", "no": i, "theme": theme, "words": items})

    trials = []
    for t in TRIALS:
        trials.append({
            "id": f"P{t['no']:02d}", **{k: t[k] for k in ("no", "title", "rune_title")},
            "cards": [{"title": a, "body": b} for a, b in t["cards"]],
            "runes": [{"symbol": s, "desc": d, "words": [{"word": w, "ipa": nfc(ipa_of(w))} for w in ws]} for s, d, ws in t["runes"]],
            "pairs": [{"a": a, "a_ipa": nfc(ipa_of(a)), "b": b, "b_ipa": nfc(ipa_of(b))} for a, b in t["pairs"]],
            "homophones": [{"a": a, "b": b, "ipa": nfc(ipa_of(a)), "wrong": [{"word": x, "ipa": nfc(ipa_of(x))} for x in wr]}
                           for a, b, wr in t.get("homophones", [])],
            "decode": [{"word": w, "ipa": nfc(ipa_of(w))} for w in t["decode"]],
            "stress": [{"word": w, "syllables": s, "stressed": k} for w, s, k in t["stress"]],
        })

    units = []
    for u in UNITS:
        quiz = []
        for n, (typ, prompt, ans, opts, expl) in enumerate(u["quiz"], 1):
            # 영작은 채점이 흔들리므로 단어 배열로 낸다 (2026-12-19 결정)
            if typ == "write":
                typ, prompt, opts = "order", prompt.replace("영작하세요: ", ""), ans.rstrip(".?!").split()
            # 지시문을 분명하게: "지시: 문제" 형태면 나누고, 없으면 유형별 기본 지시문을 붙인다
            instr = None
            if ": " in prompt and re.search(r"[가-힣]", prompt.split(": ", 1)[0]):
                instr, prompt = prompt.split(": ", 1)
            if typ == "choice" and "___" not in prompt and not instr:
                instr, prompt = prompt, ""  # "올바른 문장을 고르세요." 처럼 문제 자체가 지시문
            if typ == "fix":
                instr = "틀린 곳을 고쳐서 문장 전체를 바르게 다시 쓰세요."
            elif typ == "order":
                instr = "단어를 순서대로 눌러서 우리말 뜻에 맞는 영어 문장을 만드세요."
            elif not instr:
                instr = "빈칸에 알맞은 말을 고르세요." if typ == "choice" else "빈칸에 알맞은 말을 쓰세요."
            else:
                instr = instr.rstrip(".") + "."
            q = {"id": f"{u['id']}-q{n:02d}", "type": typ, "instruction": instr, "prompt": prompt, "answer": ans, "explain": expl}
            if typ == "choice":
                q["options"] = opts
            elif typ == "order":
                q["tokens"] = opts
            elif typ == "fix":
                q["wrong_part"] = opts[0]
            elif typ in ("blank", "write") and opts:
                q["also_accept"] = opts
            quiz.append(q)
        units.append({
            "id": u["id"], "title": u["title"], "floor": u["floor"],
            "cards": [{"title": a, "body": b, "example": c, "example_en": english_of(c)} for a, b, c in u["cards"]],
            "quiz": quiz,
            "battle": [{"id": f"{u['id']}-b{n:02d}", "sentence": s, "answer": a, "wrong": w}
                       for n, (s, a, w) in enumerate(u["battle"], 1)],
        })
    phonics = []
    for ph in PHONICS:
        phonics.append({
            "id": f"F{ph['no']:02d}", "no": ph["no"], "kind": ph["kind"], "title": ph["title"], "quiz_label": ph["quiz_label"],
            "cards": [{"title": a, "body": b} for a, b in ph["cards"]],
            "sounds": [{"label": l, "symbol": sym, "desc": d, "words": [{"word": w, "ipa": nfc(ipa_of(w))} for w in ws]} for l, sym, d, ws in ph["sounds"]],
            "pairs": [{"a": a, "a_ipa": nfc(ipa_of(a)), "b": b, "b_ipa": nfc(ipa_of(b))} for a, b in ph["pairs"]],
        })
    return {"pack": "core-1", "version": 2, "vocab_sets": vocab_sets, "ipa_trials": trials, "grammar_units": units, "phonics_units": phonics}


def validate(p):
    errs = []
    seen = set()
    for s in p["vocab_sets"]:
        if len(s["words"]) != 20: errs.append(f"{s['id']} 단어 수 {len(s['words'])}")
        for w in s["words"]:
            if w["id"] in seen: errs.append(f"중복 {w['id']}")
            seen.add(w["id"])
            if not (w["ipa"].startswith("[") and w["ipa"].endswith("]")): errs.append(f"발음 형식 {w['word']}")
            if "\u0301" not in unicodedata.normalize("NFD", w["ipa"]): errs.append(f"강세 없음 {w['word']}")
    for u in p["grammar_units"]:
        if len(u["quiz"]) != 12: errs.append(f"{u['id']} 문제 수")
        if len(u["battle"]) != 10: errs.append(f"{u['id']} 배틀 수")
        for q in u["quiz"]:
            if q["type"] == "choice" and q["answer"] not in q["options"]: errs.append(f"{q['id']} 정답이 보기에 없음")
            if q["type"] == "order":
                if sorted(q["answer"].rstrip(".?").split()) != sorted(q["tokens"]): errs.append(f"{q['id']} 배열 단어 불일치")
            if q["type"] == "fix" and q["wrong_part"] not in q["prompt"]: errs.append(f"{q['id']} 틀린 부분이 문제에 없음")
        for b in u["battle"]:
            if "___" not in b["sentence"] or b["answer"] in b["wrong"]: errs.append(f"{b['id']} 형식")
    for t in p["ipa_trials"]:
        for x in t["pairs"]:
            if x["a_ipa"] == x["b_ipa"]: errs.append(f"{t['id']} 소리 구별 불가 (발음 같음): {x['a']}/{x['b']}")
        for h in t["homophones"]:
            if ipa_of(h["b"]) != h["ipa"]: errs.append(f"{t['id']} 같은 소리 아님: {h['a']}/{h['b']}")
            if any(w["ipa"] == h["ipa"] for w in h["wrong"]): errs.append(f"{t['id']} 보기도 같은 소리: {h['a']}")
        for st in t["stress"]:
            if "".join(st["syllables"]).lower() != st["word"]: errs.append(f"{t['id']} 음절 {st['word']}")
    bare = lambda x: "".join(c for c in unicodedata.normalize("NFD", x) if c not in "\u0301\u0300").strip("[]")
    for ph in p["phonics_units"]:
        for x in ph["pairs"]:
            if x["a_ipa"] == x["b_ipa"]: errs.append(f"{ph['id']} 소리 구별 불가 (발음 같음): {x['a']}/{x['b']}")
        for snd in ph["sounds"]:
            for w in snd["words"]:
                if bare(snd["symbol"]) not in bare(w["ipa"]): errs.append(f"{ph['id']} {snd['label']} {snd['symbol']} 소리가 {w['word']} {w['ipa']} 에 없음")
    raw = json.dumps(p, ensure_ascii=False)
    if "[[" in raw or "]]" in raw: errs.append("발음기호 괄호 중복")
    return errs


if __name__ == "__main__":
    pack = build()
    errs = validate(pack)
    for e in errs: print("오류:", e)
    out = HERE / "packs/core-1.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(pack, ensure_ascii=False, indent=1))
    print("ok" if not errs else f"{len(errs)}개 오류", out)

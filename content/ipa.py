"""CMU 발음 사전(ARPAbet) → 우리 교과서식 발음기호.

규칙 (설계서 6.6)
- 제1강세: 모음 위에 ´ (weather [wéðər]),  제2강세: ` (understand [ʌ̀ndərstǽnd])
- 이중모음은 첫 모음에 강세 표시: [ái] [áu] [óu] [éi] [ɔ́i]
- 긴 모음 ː : [iː] [uː] [ɔː] [ɑːr]
- 약한 모음 [ə], 강세 없는 r 소리 [ər], 강세 있는 r 소리 [ə́ːr]
- t/d/s/z 등 뒤 끝소리 n·l 은 ə 없이: season [síːzn], little [lítl], table [téibl]
"""
import unicodedata

ACUTE, GRAVE = "\u0301", "\u0300"

CONS = {
    "B": "b", "CH": "tʃ", "D": "d", "DH": "ð", "F": "f", "G": "g", "HH": "h", "JH": "dʒ", "K": "k",
    "L": "l", "M": "m", "N": "n", "NG": "ŋ", "P": "p", "R": "r", "S": "s", "SH": "ʃ", "T": "t",
    "TH": "θ", "V": "v", "W": "w", "Y": "j", "Z": "z", "ZH": "ʒ",
}


def vowel(code: str, stress: str, nxt: str | None, last: bool, r_coda: bool = False) -> str:
    """모음 하나를 교과서식으로. r_coda: 바로 뒤가 음절 끝 r (뒤에 모음이 없음)."""
    before_r = r_coda
    if code == "AA":
        return "ɑː" if before_r else "ɑ"
    if code == "AE":
        return "æ"
    if code == "AH":
        return "ʌ" if stress in "12" else "ə"
    if code == "AO":
        return "ɔː"
    if code == "AW":
        return "au"
    if code == "AY":
        return "ai"
    if code == "EH":
        return "e" if not before_r else "ɛə"
    if code == "ER":
        return "əːr" if stress in "12" else "ər"
    if code == "EY":
        return "ei"
    if code == "IH":
        return "iə" if before_r else "i"
    if code == "IY":
        if before_r:
            return "iə"
        return "iː" if stress in "12" else "i"
    if code == "OW":
        return "ou"
    if code == "OY":
        return "ɔi"
    if code == "UH":
        return "uə" if before_r else "u"
    if code == "UW":
        return "uː" if stress in "12" else "u"
    raise ValueError(code)


def mark(v: str, stress: str) -> str:
    """첫 모음 글자 뒤에 강세 부호를 붙인다."""
    if stress not in "12":
        return v
    acc = ACUTE if stress == "1" else GRAVE
    return unicodedata.normalize("NFC", v[0] + acc + v[1:])


SYLLABIC_BEFORE = set("tdsz")  # 끝소리 n (교과서는 -ʃən, -ʒən 으로 씀)
SYLLABIC_L_BEFORE = set("tdszpbkgfv")  # 끝소리 l


def to_ipa(phones: list[str]) -> str:
    out: list[str] = []
    n = len(phones)
    for i, ph in enumerate(phones):
        base = ph.rstrip("012")
        stress = ph[len(base):]
        if base in CONS:
            out.append(CONS[base])
            continue
        nxt = phones[i + 1].rstrip("012") if i + 1 < n else None
        last = i == n - 1
        after_r = phones[i + 2] if i + 2 < n else None
        r_coda = nxt == "R" and not (after_r and after_r[-1] in "012")
        v = vowel(base, stress, nxt, last, r_coda)
        # 끝소리 n·l 앞의 약한 ə 생략 (season [síːzn], little [lítl])
        if base == "AH" and stress == "0" and i == n - 2 and nxt in ("N", "L") and out:
            prev = out[-1][-1]
            if (nxt == "N" and prev in SYLLABIC_BEFORE) or (nxt == "L" and prev in SYLLABIC_L_BEFORE):
                continue
        if base == "ER" and nxt == "R":
            v = v[:-1]  # ER 다음 R 중복 방지
        # 교과서식: 약한 모음(i, iː)과 끝의 ou 에는 두 번째 강세를 찍지 않는다
        if stress == "2" and (base in ("IH", "IY") or (base == "OW" and last)):
            v = vowel(base, "0", nxt, last, r_coda)
            stress = "0"
        out.append(mark(v, stress))
    s = "".join(out).replace("rr", "r")
    return f"[{s}]"


if __name__ == "__main__":
    import cmudict
    d = cmudict.dict()
    for w in ["weather", "season", "cloudy", "banana", "understand", "light", "now", "go", "sheep", "school",
              "teacher", "happy", "little", "table", "button", "car", "dog", "bird", "first", "hello",
              "water", "comfortable", "vegetable", "think", "this", "orange", "family", "computer",
              "because", "usually", "pleasure", "about", "picture", "chair", "hair", "the", "a"]:
        print(w, to_ipa(d[w][0]), d[w][0])

"""연구용 검사 문항 → probe.json. 검사기: 연습(T)/비연습(U) 구분과 목표 음소가 맞는지 확인한다."""
import json, random, sys, unicodedata
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "data")); sys.path.insert(0, str(HERE))
from probe import PRODUCTION, PERCEPTION
from build_pack import ipa_of, nfc

pack = json.loads((HERE / "packs/core-1.json").read_text())
trained = set()
for u in pack["phonics_units"]:
    for s in u["sounds"]: trained.update(w["word"] for w in s["words"])
    for x in u["pairs"]: trained.update([x["a"], x["b"]])
heard_in_app = set(trained)
for t in pack["ipa_trials"]:
    for x in t["pairs"]: heard_in_app.update([x["a"], x["b"]])
    heard_in_app.update(d["word"] for d in t["decode"])

bare = lambda x: "".join(c for c in unicodedata.normalize("NFD", x) if c not in "\u0301\u0300").strip("[]")
errs = []
prod = []
for ph, (tw, uw) in PRODUCTION.items():
    for w, kind in [(x, "T") for x in tw] + [(x, "U") for x in uw]:
        ipa = nfc(ipa_of(w))
        if ph not in bare(ipa): errs.append(f"산출 {w} {ipa} 에 {ph} 없음")
        if kind == "T" and w not in trained: errs.append(f"산출 {w}: 연습 단어(T)인데 파닉스에 없음")
        if kind == "U" and w in heard_in_app: errs.append(f"산출 {w}: 비연습(U)인데 앱 소리 연습에 나옴")
        prod.append({"id": f"P-{ph}-{w}", "word": w, "ipa": ipa, "target": ph, "trained": kind == "T"})
perc = []
for cid, (p1, p2, pairs) in PERCEPTION.items():
    for a, b, kind in pairs:
        ia, ib = nfc(ipa_of(a)), nfc(ipa_of(b))
        if ia == ib: errs.append(f"지각 {a}/{b} 발음 같음")
        if p1 not in bare(ia) or p2 not in bare(ib): errs.append(f"지각 {a}{ia}/{b}{ib} 목표 음소 불일치")
        if kind == "T" and not (a in trained and b in trained): errs.append(f"지각 {a}/{b}: T인데 파닉스에 없음")
        if kind == "U" and (a in heard_in_app or b in heard_in_app): errs.append(f"지각 {a}/{b}: U인데 앱에 나옴")
        for target, ph in [(a, p1), (b, p2)]:
            perc.append({"id": f"S-{cid}-{a}-{b}-{target}", "contrast": cid, "a": a, "a_ipa": ia, "b": b, "b_ipa": ib,
                         "answer": target, "target": ph, "trained": kind == "T"})
rnd = random.Random(20261219)  # 고정 순서: 모든 학생·모든 회차가 같은 순서
rnd.shuffle(prod); rnd.shuffle(perc)
for e in errs: print("오류:", e)
out = {"version": 1, "voice_training": "af_heart", "voice_perception": "am_michael", "production": prod, "perception": perc}
Path(sys.argv[1]).write_text(json.dumps(out, ensure_ascii=False, indent=1))
print("ok" if not errs else f"{len(errs)}개 오류", len(prod), len(perc))

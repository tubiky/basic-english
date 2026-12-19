"""콘텐츠 팩의 영어 단어·예문을 Kokoro(af_heart)로 읽어 mp3 로 만든다. 이미 있는 파일은 건너뛴다."""
import hashlib, json, subprocess, sys, unicodedata
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro

PACK = Path(sys.argv[1]); OUT = Path(sys.argv[2]); INDEX = Path(sys.argv[3])
# 여러 소리로 읽히는 단어는 이 앱에서 가르치는 소리로 고정
PHONEMES = {"live": "lˈɪv", "use": "jˈuːz"}

def norm(t): return unicodedata.normalize("NFC", t).strip().lower()

p = json.loads(PACK.read_text())
words, sents = set(), set()
for s in p["vocab_sets"]:
    for w in s["words"]:
        words.add(w["word"]); sents.add(w["example"])
for t in p["ipa_trials"]:
    for r in t["runes"]: words.update(x["word"] for x in r["words"])
    for x in t["pairs"]: words.update([x["a"], x["b"]])
    for h in t.get("homophones", []): words.update([h["a"], h["b"], *(w["word"] for w in h["wrong"])])
    words.update(x["word"] for x in t["decode"]); words.update(x["word"] for x in t["stress"])

for g in p.get("grammar_units", []):
    sents.update(c["example_en"] for c in g["cards"] if c.get("example_en"))
for u in p.get("phonics_units", []):
    for snd in u["sounds"]: words.update(w["word"] for w in snd["words"])
    for x in u["pairs"]: words.update([x["a"], x["b"]])

k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
jobs = [(w, f"w/{w}.mp3", 0.85) for w in sorted(words)] + [(s, f"s/{hashlib.sha1(norm(s).encode()).hexdigest()[:12]}.mp3", 0.9) for s in sorted(sents)]
for n, (text, rel, speed) in enumerate(jobs, 1):
    dst = OUT / rel
    if not dst.exists():
        dst.parent.mkdir(parents=True, exist_ok=True)
        if text in PHONEMES:
            audio, sr = k.create(PHONEMES[text], voice="af_heart", speed=speed, is_phonemes=True)
        else:
            audio, sr = k.create(text, voice="af_heart", speed=speed, lang="en-us")
        sf.write("/tmp/clip.wav", audio, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/clip.wav", "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60",
                        "-ac", "1", "-b:a", "48k", str(dst)], check=True)
    index[norm(text)] = "/audio/" + rel
    if n % 50 == 0: print(n, "/", len(jobs), flush=True)
INDEX.write_text(json.dumps(dict(sorted(index.items())), ensure_ascii=False, indent=0))
print("done", len(jobs))

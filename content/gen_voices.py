"""여러 화자 연습 음성 (HVPT): 소리 구별·파닉스 단어를 연습용 목소리 여러 개로 녹음한다.
검사 음성(probe.json 의 voice_perception)은 연습에 절대 쓰지 않는다."""
import json, subprocess, sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro

PACK, PROBE, OUT, INDEX = map(Path, sys.argv[1:5])
EXTRA_VOICES = ["af_bella", "am_fenrir", "am_puck"]  # Kokoro 음질 등급이 높은 미국 화자  # + 기존 af_heart = 연습 화자 4명 (여 2, 남 2)
p = json.loads(PACK.read_text()); probe = json.loads(PROBE.read_text())
assert probe["voice_perception"] not in EXTRA_VOICES + ["af_heart"], "검사 화자는 연습에 쓰면 안 됨"
words = set()
for u in p["phonics_units"]:
    for s in u["sounds"]: words.update(w["word"] for w in s["words"])
    for x in u["pairs"]: words.update([x["a"], x["b"]])
for t in p["ipa_trials"]:
    for x in t["pairs"]: words.update([x["a"], x["b"]])
    for h in t.get("homophones", []): words.add(h["a"])
    words.update(x["word"] for x in t["stress"])
PHONEMES = {"live": "lˈɪv", "use": "jˈuːz"}
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
base = json.loads((INDEX.parent / "audio-index.json").read_text())
index = {}
for n, w in enumerate(sorted(words), 1):
    paths = [base[w.lower()]] if w.lower() in base else []
    for v in EXTRA_VOICES:
        dst = OUT / v / f"{w}.mp3"
        if not dst.exists():
            dst.parent.mkdir(parents=True, exist_ok=True)
            audio, sr = (k.create(PHONEMES[w], voice=v, speed=0.85, is_phonemes=True) if w in PHONEMES else k.create(w, voice=v, speed=0.85, lang="en-us"))
            sf.write("/tmp/v.wav", audio, sr)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/v.wav", "-af",
                "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,loudnorm=I=-18:TP=-2",
                "-ac", "1", "-b:a", "48k", str(dst)], check=True)
        paths.append(f"/audio/v/{v}/{w}.mp3")
    index[w.lower()] = paths
    if n % 50 == 0: print(n, len(words), flush=True)
INDEX.write_text(json.dumps(dict(sorted(index.items())), ensure_ascii=False, indent=0))
print("done", len(words))

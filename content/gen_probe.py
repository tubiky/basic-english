"""듣기 검사 음성: 연습과 다른 화자(am_michael)로 녹음 → public/audio/probe/<단어>.mp3"""
import json, subprocess, sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
probe = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
voice = probe["voice_perception"]
words = sorted({x["a"] for x in probe["perception"]} | {x["b"] for x in probe["perception"]})
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
for w in words:
    dst = out / f"{w}.mp3"
    if dst.exists(): continue
    audio, sr = k.create(w, voice=voice, speed=0.9, lang="en-us")
    sf.write("/tmp/p.wav", audio, sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/p.wav", "-af",
        "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,loudnorm=I=-18:TP=-2",
        "-ar", "24000", "-ac", "1", "-b:a", "48k", str(dst)], check=True)
print("done", len(words))

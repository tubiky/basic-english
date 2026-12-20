"""발음 검사 48단어를 AI 원어민 음성 6명(여 3, 남 3)으로 녹음: 사람이 들어 보는 mp3 + 채점용 16kHz WAV + 화자별 이어 듣기 mp3"""
import json, subprocess, sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
probe = json.loads(Path(sys.argv[1]).read_text()); OUT = Path(sys.argv[2])
VOICES = ["af_heart", "af_bella", "af_nicole", "am_fenrir", "am_michael", "am_puck"]
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
items = probe["production"]
for v in VOICES:
    (OUT / "mp3" / v).mkdir(parents=True, exist_ok=True); (OUT / "wav" / v).mkdir(parents=True, exist_ok=True)
    lst = []
    for n, it in enumerate(items, 1):
        name = f"{n:02d}_{it['word']}"
        mp3 = OUT / "mp3" / v / f"{name}.mp3"; wav = OUT / "wav" / v / f"{name}.wav"
        if not wav.exists():
            audio, sr = k.create(it["word"], voice=v, speed=0.9, lang="en-us")
            sf.write("/tmp/b.wav", audio, sr)
            af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=100,apad=pad_dur=0.2,loudnorm=I=-18:TP=-2"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/b.wav", "-af", af, "-ac", "1", "-b:a", "64k", str(mp3)], check=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/b.wav", "-af", af, "-ac", "1", "-ar", "16000", "-sample_fmt", "s16", str(wav)], check=True)
        lst.append(mp3)
    # 화자별로 48단어를 순서대로 이어 붙인 파일 (단어 사이 1초)
    cat = OUT / "listen" / f"{v}_48words.mp3"; cat.parent.mkdir(exist_ok=True)
    if not cat.exists():
        listfile = OUT / f"{v}.txt"
        listfile.write_text("".join(f"file '{p}'\nfile '/tmp/silence.mp3'\n" for p in lst))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listfile), "-ac", "1", "-b:a", "64k", str(cat)], check=True)
    print(v, "done", flush=True)

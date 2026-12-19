// 발음 점수: 녹음 → AI 채점. 기능 스위치(pronunciationScore)가 켜지면 서버(/api/pronunciation)로 보낸다.
// 서버는 Azure 발음 평가를 부르고 아래 형식으로 돌려준다. 꺼져 있으면 null (점수 없이 비교 듣기만).
import { isOn } from "@/config/flags";

export type PronScore = {
  accuracy: number;                       // 단어 전체 정확도 0~100
  error?: string | null;                  // Mispronunciation 등 (없으면 null)
  phonemes: { ipa: string; score: number }[]; // 소리별 점수
};

/** 녹음(webm/mp4)을 Azure 가 받는 16kHz 모노 WAV 로 바꾼다 */
export async function toWav16k(blob: Blob): Promise<Blob> {
  const ctx = new AudioContext();
  const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
  await ctx.close();
  const rate = 16000, len = Math.ceil(decoded.duration * rate);
  const off = new OfflineAudioContext(1, len, rate);
  const src = off.createBufferSource(); src.buffer = decoded; src.connect(off.destination); src.start();
  const pcm = (await off.startRendering()).getChannelData(0);
  const buf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(buf);
  const str = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, pcm.length * 2, true);
  pcm.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 0x7fff, true));
  return new Blob([buf], { type: "audio/wav" });
}

export async function scorePronunciation(audio: Blob, word: string, target?: string): Promise<PronScore | null> {
  if (!isOn("pronunciationScore")) return null;
  try {
    const fd = new FormData();
    fd.append("audio", await toWav16k(audio)); fd.append("word", word); if (target) fd.append("target", target);
    const res = await fetch("/api/pronunciation", { method: "POST", body: fd });
    return res.ok ? ((await res.json()) as PronScore) : null;
  } catch { return null; }
}

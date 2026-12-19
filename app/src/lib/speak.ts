// 영어 소리 내기. AI 음성 파일(public/audio)이 있으면 그것을, 없으면 브라우저 음성 합성을 쓴다.
import audioIndex from "@/content/audio-index.json";

const INDEX = audioIndex as Record<string, string>;
const key = (t: string) => t.normalize("NFC").trim().toLowerCase();

let voice: SpeechSynthesisVoice | undefined;
function pickVoice() {
  if (typeof speechSynthesis === "undefined") return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === "en-US" && /Samantha|Google US|Aria|Jenny/i.test(v.name))
    ?? vs.find((v) => v.lang === "en-US") ?? vs.find((v) => v.lang.startsWith("en"));
}
if (typeof speechSynthesis !== "undefined") { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

let player: HTMLAudioElement | undefined;
const cache = new Map<string, HTMLAudioElement>();

/** 음성 파일이 있는지 */
export const hasAudio = (text: string) => key(text) in INDEX;

/** 다음에 나올 소리를 미리 받아 두기 (끊김 줄이기) */
export function preload(texts: string[]) {
  if (typeof Audio === "undefined") return;
  for (const t of texts) {
    const src = INDEX[key(t)];
    if (src && !cache.has(src)) { const a = new Audio(src); a.preload = "auto"; cache.set(src, a); }
  }
}

function synth(text: string, rate: number) {
  if (typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  if (!voice) pickVoice();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate;
  if (voice) u.voice = voice;
  // 크롬은 cancel 직후 바로 speak 하면 소리가 안 날 때가 있어서 잠깐 띄운다
  setTimeout(() => speechSynthesis.speak(u), 60);
}

export function speak(text: string, rate = 0.85) {
  const src = INDEX[key(text)];
  if (src && typeof Audio !== "undefined") {
    player?.pause();
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    const a = cache.get(src) ?? new Audio(src);
    cache.set(src, a);
    a.currentTime = 0;
    player = a;
    a.play().catch(() => synth(text, rate)); // 파일을 못 받으면 음성 합성으로
    return;
  }
  synth(text, rate);
}

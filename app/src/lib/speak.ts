// 영어 소리 내기. AI 음성 파일(public/audio)이 있으면 그것을, 없으면 브라우저 음성 합성을 쓴다.
import audioIndex from "@/content/audio-index.json";
import audioVoices from "@/content/audio-voices.json";

const INDEX = audioIndex as Record<string, string>;
// 소리 구별 연습용 여러 화자 음성 (HVPT): 단어 → 화자별 파일 목록
const VOICES = audioVoices as Record<string, string[]>;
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
export function preload(texts: string[], varied = false) {
  if (typeof Audio === "undefined") return;
  for (const t of texts) {
    const srcs = varied && VOICES[key(t)] ? VOICES[key(t)] : [INDEX[key(t)]];
    for (const src of srcs) if (src && !cache.has(src)) { const a = new Audio(src); a.preload = "auto"; cache.set(src, a); }
  }
}

function play(src: string, fallback: () => void) {
  player?.pause();
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  const a = cache.get(src) ?? new Audio(src);
  cache.set(src, a);
  a.currentTime = 0;
  player = a;
  a.play().catch(fallback);
}

/** 여러 화자 중 한 명의 목소리로 (매번 무작위). 여러 화자 음성이 없으면 기본 목소리 */
export function speakVaried(text: string) {
  const list = VOICES[key(text)];
  if (list?.length && typeof Audio !== "undefined") { play(list[Math.floor(Math.random() * list.length)], () => speak(text)); return; }
  speak(text);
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
  if (src && typeof Audio !== "undefined") { play(src, () => synth(text, rate)); return; } // 파일을 못 받으면 음성 합성으로
  synth(text, rate);
}

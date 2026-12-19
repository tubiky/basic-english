// 영어 소리 내기. 미리 만든 음성 파일이 있으면 그것을, 없으면 브라우저 음성 합성을 쓴다.
let voice: SpeechSynthesisVoice | undefined;
function pickVoice() {
  if (typeof speechSynthesis === "undefined") return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === "en-US" && /Samantha|Google US|Aria|Jenny/i.test(v.name))
    ?? vs.find((v) => v.lang === "en-US") ?? vs.find((v) => v.lang.startsWith("en"));
}
if (typeof speechSynthesis !== "undefined") { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

export function speak(text: string, rate = 0.85) {
  if (typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate;
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

// 짧은 효과음 (파일 없이 Web Audio 로 만든다)
let ctx: AudioContext | undefined;
export let soundOn = true;
export const setSound = (on: boolean) => { soundOn = on; };

function tone(freqs: number[], dur = 0.09, type: OscillatorType = "triangle") {
  if (!soundOn || typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext();
  const t0 = ctx.currentTime;
  freqs.forEach((f, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.12, t0 + i * dur); g.gain.exponentialRampToValueAtTime(0.001, t0 + (i + 1) * dur + 0.05);
    o.connect(g).connect(ctx!.destination); o.start(t0 + i * dur); o.stop(t0 + (i + 1) * dur + 0.06);
  });
}
export const sfx = {
  right: () => tone([660, 880]),
  wrong: () => tone([220, 165], 0.12, "sawtooth"),
  clear: () => tone([523, 659, 784, 1047], 0.11),
  hit: () => tone([330, 247], 0.06, "square"),
};

import "server-only";
import probe from "@/content/packs/probe.json";
// 기준 음성: 검사 48단어를 AI 원어민 음성 6명이 읽은 녹음 (public/baseline/<화자>/<번호>_<단어>.wav)
export const BASELINE_VOICES = [
  { id: "af_heart", label: "여성 1 (heart)", gender: "여" },
  { id: "af_bella", label: "여성 2 (bella)", gender: "여" },
  { id: "af_nicole", label: "여성 3 (nicole)", gender: "여" },
  { id: "am_fenrir", label: "남성 1 (fenrir)", gender: "남" },
  { id: "am_michael", label: "남성 2 (michael)", gender: "남" },
  { id: "am_puck", label: "남성 3 (puck)", gender: "남" },
] as const;
export const BASELINE_ITEMS = (probe.production as { id: string; word: string; target: string; trained: boolean }[])
  .map((x, i) => ({ ...x, no: i + 1, file: `${String(i + 1).padStart(2, "0")}_${x.word}.wav` }));

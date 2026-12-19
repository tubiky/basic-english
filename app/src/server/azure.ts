import "server-only";
// Azure 발음 평가 (짧은 음성 REST). 16kHz 모노 WAV 를 받는다.
type Scored = { AccuracyScore?: number; ErrorType?: string; PronunciationAssessment?: { AccuracyScore?: number; ErrorType?: string } };
type AzureWord = Scored & { Word: string; Phonemes?: (Scored & { Phoneme: string })[] };
export type AzureResult = { RecognitionStatus: string; DisplayText?: string; NBest?: (Scored & { Words?: AzureWord[] })[] };
const acc = (x?: Scored) => x?.PronunciationAssessment?.AccuracyScore ?? x?.AccuracyScore ?? 0;

export type Score = { accuracy: number; error: string | null; phonemes: { ipa: string; score: number }[]; raw: AzureResult | null };

export const azureReady = () => !!(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION);

export async function assess(wav: ArrayBuffer, word: string): Promise<Score> {
  const key = process.env.AZURE_SPEECH_KEY, region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) throw new Error("Azure 설정 없음");
  const params = Buffer.from(JSON.stringify({ ReferenceText: word, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive", EnableMiscue: true, PhonemeAlphabet: "IPA" })).toString("base64");
  const res = await fetch(`https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`, {
    method: "POST",
    headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000", "Pronunciation-Assessment": params, Accept: "application/json" },
    body: Buffer.from(wav),
  });
  if (!res.ok) throw new Error("azure " + res.status);
  const data = (await res.json()) as AzureResult;
  const best = data.NBest?.[0];
  if (data.RecognitionStatus !== "Success" || !best) return { accuracy: 0, error: "NoMatch", phonemes: [], raw: data };
  const words = best.Words ?? [];
  return {
    accuracy: acc(best),
    error: words.map((w) => w.PronunciationAssessment?.ErrorType ?? w.ErrorType).find((e) => e && e !== "None") ?? null,
    phonemes: words.flatMap((w) => (w.Phonemes ?? []).map((p) => ({ ipa: p.Phoneme, score: acc(p) }))),
    raw: data,
  };
}

/** 목표 음소 점수 (Azure 는 r 을 ɹ, tʃ 를 ʧ 로 쓸 수 있다) */
export function targetScore(phonemes: Score["phonemes"], target: string | null | undefined): number | null {
  if (!target) return null;
  const alias: Record<string, string[]> = { r: ["r", "ɹ"], "dʒ": ["dʒ", "ʤ"], "tʃ": ["tʃ", "ʧ"] };
  const keys = alias[target] ?? [target];
  const hits = phonemes.filter((p) => keys.includes(p.ipa));
  return hits.length ? Math.min(...hits.map((h) => h.score)) : null;
}

/** WAV 크기·형식 기본 확인 */
export function checkWav(buf: ArrayBuffer, max = 400_000) {
  if (buf.byteLength < 100 || buf.byteLength > max) return false;
  const h = new Uint8Array(buf, 0, 12);
  return String.fromCharCode(...h.slice(0, 4)) === "RIFF" && String.fromCharCode(...h.slice(8, 12)) === "WAVE";
}

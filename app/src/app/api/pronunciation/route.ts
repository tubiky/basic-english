// AI 발음 채점: 학생 녹음(16kHz WAV)을 Azure 발음 평가로 보내고 점수만 돌려준다. 녹음은 저장하지 않는다.
// 필요한 환경 변수: AZURE_SPEECH_KEY, AZURE_SPEECH_REGION (예: koreacentral)
import { NextResponse } from "next/server";

export const runtime = "nodejs";
const MAX_BYTES = 400_000; // 약 12초 분량

// 짧은 음성 REST 는 점수를 바로 붙여서(AccuracyScore), SDK 는 PronunciationAssessment 아래에 준다. 둘 다 읽는다.
type Scored = { AccuracyScore?: number; ErrorType?: string; PronunciationAssessment?: { AccuracyScore?: number; ErrorType?: string } };
type AzureWord = Scored & { Word: string; Phonemes?: (Scored & { Phoneme: string })[] };
type AzureResult = { RecognitionStatus: string; DisplayText?: string; NBest?: (Scored & { Display?: string; Lexical?: string; Words?: AzureWord[] })[] };
const acc = (x?: Scored) => x?.PronunciationAssessment?.AccuracyScore ?? x?.AccuracyScore ?? 0;

export async function POST(req: Request) {
  const key = process.env.AZURE_SPEECH_KEY, region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) return NextResponse.json({ error: "not configured" }, { status: 503 });

  const form = await req.formData();
  const audio = form.get("audio"), word = String(form.get("word") ?? "").trim();
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_BYTES) return NextResponse.json({ error: "bad audio" }, { status: 400 });
  if (!/^[A-Za-z' -]{1,40}$/.test(word)) return NextResponse.json({ error: "bad word" }, { status: 400 });

  const params = Buffer.from(JSON.stringify({
    ReferenceText: word, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive", EnableMiscue: true, PhonemeAlphabet: "IPA",
  })).toString("base64");
  const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000", "Pronunciation-Assessment": params, Accept: "application/json" },
    body: Buffer.from(await audio.arrayBuffer()),
  });
  if (!res.ok) return NextResponse.json({ error: "azure " + res.status }, { status: 502 });
  const data = (await res.json()) as AzureResult;
  const best = data.NBest?.[0];
  if (data.RecognitionStatus !== "Success" || !best) return NextResponse.json({ accuracy: 0, error: "NoMatch", phonemes: [] });
  const words = best.Words ?? [];
  const err = words.map((w) => w.PronunciationAssessment?.ErrorType ?? w.ErrorType).find((e) => e && e !== "None");
  return NextResponse.json({
    accuracy: acc(best),
    error: err ?? null, // Mispronunciation(잘못 발음) / Omission(빠뜨림) 등
    phonemes: words.flatMap((w) => (w.Phonemes ?? []).map((p) => ({ ipa: p.Phoneme, score: acc(p) }))),
    ...(process.env.PRON_DEBUG === "1" ? { raw: data } : {}),
  });
}

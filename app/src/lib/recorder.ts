// 마이크 녹음 (MediaRecorder). 녹음은 기기 안에서만 쓰고 저장하지 않는다.
export type Recording = { blob: Blob; url: string };

function pickMime() {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/aac"].find((m) => MediaRecorder.isTypeSupported(m));
}

export const canRecord = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

let stream: MediaStream | null = null;
export async function getMic(): Promise<MediaStream> {
  if (stream && stream.active) return stream;
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  return stream;
}
export function releaseMic() { stream?.getTracks().forEach((t) => t.stop()); stream = null; }

/** 녹음 시작. 돌려받은 stop() 을 부르거나 maxMs 가 지나면 끝난다. */
export async function record(maxMs = 3000): Promise<{ stop: () => void; done: Promise<Recording> }> {
  const s = await getMic();
  const mime = pickMime();
  const rec = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise<Recording>((res) => {
    rec.onstop = () => { const blob = new Blob(chunks, { type: rec.mimeType || mime || "audio/webm" }); res({ blob, url: URL.createObjectURL(blob) }); };
  });
  rec.start();
  const timer = setTimeout(() => rec.state !== "inactive" && rec.stop(), maxMs);
  return { stop: () => { clearTimeout(timer); if (rec.state !== "inactive") rec.stop(); }, done };
}

// JSON API 호출 (오류 문구를 그대로 돌려준다)
export async function api<T = { ok: boolean }>(url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d as { error?: string }).error ?? "잠시 후 다시 해 주세요");
  return d as T;
}

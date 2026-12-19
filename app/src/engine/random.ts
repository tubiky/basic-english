// 시드가 있는 난수: 같은 시드면 같은 문제 순서 (테스트·고스트 배틀 재현용)
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
export function shuffle<T>(arr: readonly T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function sample<T>(arr: readonly T[], n: number, r: () => number, exclude?: (x: T) => boolean): T[] {
  return shuffle(exclude ? arr.filter((x) => !exclude(x)) : arr, r).slice(0, n);
}

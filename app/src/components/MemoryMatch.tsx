"use client";
// 메모리 매치: 뒤집힌 카드에서 단어와 뜻 짝 찾기
import { useMemo, useState } from "react";
import type { Word } from "@/content/types";
import { rng, shuffle } from "@/engine/random";
import { speak } from "@/lib/speak";
import { sfx } from "@/lib/sfx";

type Tile = { key: string; pair: string; text: string; en: boolean };
export function MemoryMatch({ words, seed, onDone }: { words: Word[]; seed: number; onDone: (r: { tries: number; pairs: number }) => void }) {
  const tiles = useMemo<Tile[]>(() => {
    const r = rng(seed);
    const pick = shuffle(words, r).slice(0, 6);
    return shuffle(pick.flatMap((w) => [{ key: w.id + "e", pair: w.id, text: w.word, en: true }, { key: w.id + "k", pair: w.id, text: w.meaning, en: false }]), r);
  }, [words, seed]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [tries, setTries] = useState(0);

  function tap(k: number) {
    if (open.length === 2 || open.includes(k) || found.includes(tiles[k].pair)) return;
    if (tiles[k].en) speak(tiles[k].text);
    const o = [...open, k];
    setOpen(o);
    if (o.length === 2) {
      setTries((t) => t + 1);
      const [a, b] = o.map((x) => tiles[x]);
      if (a.pair === b.pair) {
        sfx.right();
        const f = [...found, a.pair];
        setTimeout(() => { setFound(f); setOpen([]); if (f.length === tiles.length / 2) onDone({ tries: tries + 1, pairs: f.length }); }, 350);
      } else { sfx.wrong(); setTimeout(() => setOpen([]), 800); }
    }
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="muted small">단어와 뜻이 같은 짝을 찾으세요</div>
        <div className="chip">{found.length} / {tiles.length / 2} · {tries}번</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 10 }}>
        {tiles.map((t, k) => {
          const shown = open.includes(k) || found.includes(t.pair);
          return (
            <button key={t.key} onClick={() => tap(k)} className={`opt ${found.includes(t.pair) ? "ok" : ""}`}
              style={{ minHeight: 86, fontSize: t.en ? 17 : 13, background: shown ? undefined : "linear-gradient(135deg,#24407A,#3A2A6B)", color: shown ? undefined : "var(--gold)" }}>
              {shown ? t.text : "✦"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

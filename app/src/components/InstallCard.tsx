"use client";
// 홈 화면에 앱처럼 추가하기 안내 (안드로이드는 버튼 한 번, 아이폰은 공유 메뉴)
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let saved: BIPEvent | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as BIPEvent; });
}

export function InstallCard() {
  const [env, setEnv] = useState<{ standalone: boolean; ios: boolean; canPrompt: boolean } | null>(null);
  useEffect(() => {
    const check = () => setEnv({
      standalone: window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true,
      ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
      canPrompt: !!saved,
    });
    check();
    const on = (e: Event) => { e.preventDefault(); saved = e as BIPEvent; check(); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!env) return null;
  if (env.standalone) return <div className="card small muted">앱으로 실행 중이에요. 홈 화면 아이콘으로 바로 열 수 있어요.</div>;

  return (
    <div className="card" style={{ borderColor: "var(--gold)" }}>
      <div className="row"><Icon name="star" color="var(--gold)" /><div style={{ fontWeight: 900 }}>홈 화면에 앱으로 추가하기</div></div>
      {env.canPrompt ? (
        <button className="btn wide" style={{ marginTop: 12 }} onClick={async () => { await saved?.prompt(); saved = null; setEnv({ ...env, canPrompt: false }); }}>앱 설치</button>
      ) : env.ios ? (
        <div className="small" style={{ marginTop: 8, lineHeight: 1.8 }}>
          사파리에서 아래쪽 <b>공유 버튼</b>(네모에서 화살표가 나온 모양)을 누르고 <b>&lsquo;홈 화면에 추가&rsquo;</b>를 고르세요.
        </div>
      ) : (
        <div className="small" style={{ marginTop: 8, lineHeight: 1.8 }}>
          크롬 오른쪽 위 <b>⋮ 메뉴</b>에서 <b>&lsquo;홈 화면에 추가&rsquo;</b> 또는 <b>&lsquo;앱 설치&rsquo;</b>를 누르세요.
        </div>
      )}
    </div>
  );
}

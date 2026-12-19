"use client";
// 화면에 머문 시간 기록 (회원만 서버로). 다른 앱으로 가 있는 동안은 세지 않는다.
import { useEffect } from "react";
import { useMe } from "./me";

export function useStudyTime(area: "phonics" | "temple" | "stage" | "dungeon" | "review" | "probe", unitId?: string) {
  const { me } = useMe();
  const member = me?.kind === "student";
  useEffect(() => {
    if (!member) return;
    let startedAt = Date.now(), visibleSince: number | null = document.visibilityState === "visible" ? Date.now() : null, ms = 0;
    const send = (keepalive: boolean) => {
      if (visibleSince) { ms += Date.now() - visibleSince; visibleSince = null; }
      if (ms >= 3000) fetch("/api/study-time", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive, body: JSON.stringify({ area, unitId, startedAt, ms }) }).catch(() => {});
      ms = 0;
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") send(true);
      else { visibleSince = Date.now(); startedAt = Date.now(); }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => { document.removeEventListener("visibilitychange", onVis); send(true); };
  }, [member, area, unitId]);
}

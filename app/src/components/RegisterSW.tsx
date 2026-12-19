"use client";
import { useEffect } from "react";
// 서비스 워커: 한 번 연 화면·음성은 저장해 두고, 인터넷이 끊겨도 열리게 한다.
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

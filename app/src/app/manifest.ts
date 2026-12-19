import type { MetadataRoute } from "next";
// 홈 화면에 추가하면 앱처럼 전체 화면으로 열린다.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "하루 한 걸음 기초 영어", short_name: "한걸음 영어",
    description: "기초 어휘·문법·발음기호를 게임으로 익히는 판타지 모험",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait", lang: "ko",
    background_color: "#0E1328", theme_color: "#0E1328",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

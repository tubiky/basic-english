import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "하루 한 걸음 기초 영어", short_name: "한걸음 영어", start_url: "/", display: "standalone",
    background_color: "#0E1328", theme_color: "#0E1328",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ProfileProvider } from "@/lib/profile";

export const metadata: Metadata = {
  title: "하루 한 걸음 기초 영어",
  description: "초·중등 기초 어휘와 문법, 발음기호를 게임으로 익히는 판타지 모험",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#0E1328", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <div className="app"><ProfileProvider>{children}</ProfileProvider></div>
      </body>
    </html>
  );
}

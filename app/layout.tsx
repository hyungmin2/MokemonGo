import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const socialImage = `${protocol}://${host}/og.png`;

  return {
    title: "MokemonGo — 우리 동네 몬스터 탐험",
    description:
      "지도 위를 탐험하고 귀여운 모코몬을 발견해 마스터볼로 포획하세요. 최대 레벨 100!",
    applicationName: "MokemonGo",
    manifest: "/manifest.webmanifest",
    openGraph: {
      title: "MokemonGo — 우리 동네 몬스터 탐험",
      description: "오리지널 모코몬을 만나고 레벨 100 탐험가에 도전하세요.",
      type: "website",
      locale: "ko_KR",
      images: [{ url: socialImage, width: 1672, height: 936, alt: "MokemonGo 게임 미리보기" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "MokemonGo — 우리 동네 몬스터 탐험",
      description: "오리지널 모코몬을 만나고 레벨 100 탐험가에 도전하세요.",
      images: [socialImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

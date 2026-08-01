import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pitari-number-game.pages.dev"),
  title: "NEON LOCK — 1タップ反射神経ゲーム",
  description:
    "回転する光がゲートに重なる瞬間を狙え。30秒で限界スコアに挑む、スマホ向け1タップ反射神経ゲーム。",
  openGraph: {
    title: "NEON LOCK",
    description: "光を、捕まえろ。30秒の1タップ反射神経ゲーム。",
    url: "/",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1536,
        height: 1024,
        alt: "NEON LOCK — 光を、捕まえろ。",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEON LOCK",
    description: "光を、捕まえろ。30秒の1タップ反射神経ゲーム。",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

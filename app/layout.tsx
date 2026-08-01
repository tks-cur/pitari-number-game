import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pitari-number-game.pages.dev"),
  title: "ピタリ！RUSH — 45秒の数当てアーケード",
  description:
    "ヒントを頼りに秘密の数字を見破れ。連続正解でスコア倍率が上がる、スマホ向け45秒アーケードゲーム。",
  openGraph: {
    title: "ピタリ！RUSH",
    description: "45秒でコードを見破れ。",
    url: "/",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1730,
        height: 909,
        alt: "ピタリ！RUSH — 45秒でコードを見破れ。",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ピタリ！RUSH",
    description: "45秒でコードを見破れ。",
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

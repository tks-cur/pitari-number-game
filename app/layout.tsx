import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ピタリ！数当て",
  description: "1〜100の秘密の数字を当てる、スマホですぐ遊べるミニゲーム。",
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

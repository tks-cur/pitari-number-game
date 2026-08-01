import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pitari-number-game.pages.dev"),
  applicationName: "NEON LOCK",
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
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NEON LOCK",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080810",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body>{children}</body>
    </html>
  );
}

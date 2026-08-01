import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NEON LOCK — 1タップ反射神経ゲーム",
    short_name: "NEON LOCK",
    description: "回転する光をゲートで止める、30秒の1タップゲーム。",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#080810",
    theme_color: "#080810",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

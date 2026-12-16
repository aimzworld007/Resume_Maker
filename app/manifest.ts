import type { MetadataRoute } from "next";
import { siteDescription, siteName } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${siteName} AI Resume Builder`,
    short_name: "BuildCV",
    description: siteDescription,
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#0f766e",
    categories: ["productivity", "business"],
    icons: [
      { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
    ],
    shortcuts: [
      {
        name: "Build CV",
        short_name: "Build",
        url: "/builder?step=template",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }]
      },
      {
        name: "Templates",
        short_name: "Templates",
        url: "/templates",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }]
      }
    ]
  };
}

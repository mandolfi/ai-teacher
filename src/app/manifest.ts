import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AI Teacher — Learn AI with interactive labs",
    short_name: "AI Teacher",
    description:
      "Free interactive AI lessons in English, Italian and German: Base and Advanced paths with hands-on lab challenges.",
    lang: "en",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#0f1226",
    theme_color: "#0f1226",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}

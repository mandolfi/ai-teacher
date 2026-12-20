import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The learning app and API require an account; keep crawlers out.
      disallow: ["/app", "/api/"],
    },
    sitemap: "https://ai-teacher-lyart.vercel.app/sitemap.xml",
  };
}

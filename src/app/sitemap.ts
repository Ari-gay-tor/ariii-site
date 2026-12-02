import type { MetadataRoute } from "next";
import { log, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Newest log entry = last meaningful update. Keeps the sitemap static.
  const lastModified = log[0]?.date ?? "2026-12-02";
  return [
    { url: site.url, lastModified },
    { url: `${site.url}/me`, lastModified },
  ];
}
